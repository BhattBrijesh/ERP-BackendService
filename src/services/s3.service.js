'use strict';

/**
 * S3 Service
 * 
 * Handles S3 operations for document storage and signed URL generation.
 * Uses AWS SDK v3 for modern, modular architecture.
 */

const { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');
const ApiError = require('@/common/utils/apierror');

// S3 Client Configuration
let s3Client = null;
let bucketName = null;
let region = null;

/**
 * Initialize S3 client with configuration
 * @param {object} config - S3 configuration
 * @param {string} config.region - AWS region
 * @param {string} config.bucketName - S3 bucket name
 * @param {string} config.accessKeyId - AWS access key ID
 * @param {string} config.secretAccessKey - AWS secret access key
 * @param {string} [config.endpoint] - Custom endpoint (for S3-compatible services)
 */
function initializeS3Client(config) {
    region = config.region;
    bucketName = config.bucketName;
    
    const clientConfig = {
        region: config.region,
        credentials: {
            accessKeyId: config.accessKeyId,
            secretAccessKey: config.secretAccessKey
        }
    };
    
    if (config.endpoint) {
        clientConfig.endpoint = config.endpoint;
        clientConfig.forcePathStyle = true;
    }
    
    s3Client = new S3Client(clientConfig);
}

/**
 * Get S3 client instance (lazy initialization from environment)
 * @returns {S3Client}
 */
function getS3Client() {
    if (!s3Client) {
        // Initialize from environment variables
        const config = {
            region: process.env.AWS_REGION || process.env.S3_REGION || 'ap-south-1',
            bucketName: process.env.S3_BUCKET_NAME || process.env.AWS_S3_BUCKET,
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || process.env.S3_SECRET_KEY,
            endpoint: process.env.S3_ENDPOINT || process.env.AWS_S3_ENDPOINT
        };
        
        if (!config.bucketName || !config.accessKeyId || !config.secretAccessKey) {
            throw ApiError.internal('S3 configuration incomplete. Please set S3_BUCKET_NAME, S3_ACCESS_KEY, S3_SECRET_KEY');
        }
        
        initializeS3Client(config);
    }
    return s3Client;
}

/**
 * Get bucket name
 * @returns {string}
 */
function getBucketName() {
    if (!bucketName) {
        getS3Client(); // Initialize if needed
    }
    return bucketName;
}

/**
 * Generate a temporary signed URL for document preview/download
 * @param {string} fileKey - S3 object key
 * @param {object} options - URL options
 * @param {number} [options.expiresIn=3600] - Expiration time in seconds (default 1 hour)
 * @param {string} [options.responseContentDisposition] - Content-Disposition header value
 * @returns {Promise<string>} Signed URL
 */
async function generateSignedUrl(fileKey, options = {}) {
    const client = getS3Client();
    const bucket = getBucketName();
    const expiresIn = options.expiresIn || 3600; // 1 hour default
    
    const command = new GetObjectCommand({
        Bucket: bucket,
        Key: fileKey,
        ResponseContentDisposition: options.responseContentDisposition || `inline; filename="${fileKey.split('/').pop()}"`
    });
    
    try {
        const signedUrl = await getSignedUrl(client, command, { expiresIn });
        return signedUrl;
    } catch (error) {
        throw ApiError.internal(`Failed to generate signed URL: ${error.message}`);
    }
}

/**
 * Generate a signed URL for document upload (presigned PUT)
 * @param {string} fileKey - S3 object key
 * @param {object} options - URL options
 * @param {number} [options.expiresIn=3600] - Expiration time in seconds
 * @param {string} [options.contentType] - Content-Type for the upload
 * @returns {Promise<string>} Signed upload URL
 */
async function generateUploadUrl(fileKey, options = {}) {
    const client = getS3Client();
    const bucket = getBucketName();
    const expiresIn = options.expiresIn || 3600;
    
    const command = new PutObjectCommand({
        Bucket: bucket,
        Key: fileKey,
        ContentType: options.contentType || 'application/octet-stream'
    });
    
    try {
        const signedUrl = await getSignedUrl(client, command, { expiresIn });
        return signedUrl;
    } catch (error) {
        throw ApiError.internal(`Failed to generate upload URL: ${error.message}`);
    }
}

/**
 * Check if an object exists in S3
 * @param {string} fileKey - S3 object key
 * @returns {Promise<boolean>}
 */
async function objectExists(fileKey) {
    const client = getS3Client();
    const bucket = getBucketName();
    
    try {
        await client.send(new HeadObjectCommand({ Bucket: bucket, Key: fileKey }));
        return true;
    } catch (error) {
        if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
            return false;
        }
        throw error;
    }
}

/**
 * Delete an object from S3
 * @param {string} fileKey - S3 object key
 * @returns {Promise<void>}
 */
async function deleteObject(fileKey) {
    const client = getS3Client();
    const bucket = getBucketName();
    
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: fileKey }));
}

/**
 * Generate a unique file key for document upload
 * @param {string} applicationNo - Application number
 * @param {string} documentName - Document name
 * @param {string} fileName - Original file name
 * @returns {string} S3 object key
 */
function generateFileKey(applicationNo, documentName, fileName) {
    const timestamp = Date.now();
    const uniqueId = uuidv4().slice(0, 8);
    const sanitizedDocName = documentName.replace(/[^a-zA-Z0-9]/g, '_');
    const extension = fileName.split('.').pop() || 'pdf';
    return `admissions/${applicationNo}/${sanitizedDocName}_${timestamp}_${uniqueId}.${extension}`;
}

/**
 * Validate file key format (security check)
 * @param {string} fileKey - S3 object key to validate
 * @returns {boolean}
 */
function isValidFileKey(fileKey) {
    if (!fileKey || typeof fileKey !== 'string') return false;
    // Must be under admissions/ prefix and not contain path traversal
    return fileKey.startsWith('admissions/') && !fileKey.includes('..');
}

module.exports = {
    initializeS3Client,
    getS3Client,
    getBucketName,
    generateSignedUrl,
    generateUploadUrl,
    objectExists,
    deleteObject,
    generateFileKey,
    isValidFileKey
};