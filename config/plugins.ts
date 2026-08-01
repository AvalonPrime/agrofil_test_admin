import type { Core } from '@strapi/strapi';

const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedExecutableTypes = [
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

/**
 * Cloudflare R2 via official @strapi/provider-upload-aws-s3
 * @see https://docs.strapi.io/cms/configurations/media-library-providers/amazon-s3#cloudflare-r2
 *
 * When R2_* env vars are missing, Strapi keeps the default local upload provider.
 */
const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => {
  const r2Endpoint = env('R2_ENDPOINT');
  const r2Bucket = env('R2_BUCKET');
  const r2AccessKey = env('R2_ACCESS_KEY_ID');
  const r2Secret = env('R2_ACCESS_SECRET');
  const r2PublicUrl = env('R2_PUBLIC_URL', '').replace(/\/$/, '');
  const useR2 = Boolean(r2Endpoint && r2Bucket && r2AccessKey && r2Secret);

  const uploadConfig: Record<string, unknown> = {
    security: {
      allowedTypes: allowedMediaTypes,
      deniedTypes: deniedExecutableTypes,
    },
  };

  if (useR2) {
    uploadConfig.provider = 'aws-s3';
    uploadConfig.providerOptions = {
      // Public bucket URL (r2.dev or custom domain) — stored in Media Library URLs
      ...(r2PublicUrl ? { baseUrl: r2PublicUrl } : {}),
      s3Options: {
        credentials: {
          accessKeyId: r2AccessKey,
          secretAccessKey: r2Secret,
        },
        region: 'auto',
        endpoint: r2Endpoint,
        params: {
          Bucket: r2Bucket,
          // Do NOT set ACL — Cloudflare R2 does not support ACLs
        },
      },
    };
    uploadConfig.actionOptions = {
      upload: {},
      uploadStream: {},
      delete: {},
    };
  }

  return {
    'users-permissions': {
      config: {
        jwtManagement: 'refresh',
        sessions: {
          httpOnly: true,
        },
      },
    },
    upload: {
      config: uploadConfig,
    },
  };
};

export default config;
