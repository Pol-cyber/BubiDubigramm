import { FileValidator } from '@nestjs/common';
import { ALLOWED_MIME_TYPES } from '../constants/file.constants';

export class AllowedMimeTypeValidator extends FileValidator {
  isValid(file: Express.Multer.File) {
    return ALLOWED_MIME_TYPES.has(file.mimetype);
  }

  buildErrorMessage() {
    return `File type not allowed. Allowed types: ${[...ALLOWED_MIME_TYPES].join(', ')}`;
  }
}
