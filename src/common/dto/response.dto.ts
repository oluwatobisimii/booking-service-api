import { ApiProperty } from '@nestjs/swagger';

export class ResponseDto<T = any> {
  @ApiProperty({
    description: 'Indicates if the request was successful',
  })
  success: boolean;

  @ApiProperty({
    description: 'Response message',
  })
  message: string;

  @ApiProperty({
    description: 'Response data',
    required: false,
  })
  data?: T;

  @ApiProperty({
    description: 'Error details if request failed',
    required: false,
  })
  error?: string;

  constructor(success: boolean, message: string, data?: T, error?: string) {
    this.success = success;
    this.message = message;
    if (data !== undefined) this.data = data;
    if (error) this.error = error;
  }

  static success<T>(message: string, data?: T): ResponseDto<T> {
    return new ResponseDto(true, message, data);
  }

  static error(message: string, error?: string): ResponseDto {
    return new ResponseDto(false, message, undefined, error);
  }
}
