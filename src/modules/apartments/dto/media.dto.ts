import {
  IsString,
  IsOptional,
  IsBoolean,
  IsArray,
  IsUrl,
  IsNumber,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddImageDto {
  @ApiProperty({
    example: 'https://example.com/image.jpg',
    description: 'URL of the image',
  })
  @IsUrl()
  url: string;

  @ApiPropertyOptional({
    example: 'Living room view',
    description: 'Description of the image',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'Living room with modern furniture',
    description: 'Alt text for accessibility',
  })
  @IsOptional()
  @IsString()
  altText?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether this is the primary image',
  })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class AddVideoDto {
  @ApiProperty({
    example: 'https://example.com/video.mp4',
    description: 'URL of the video',
  })
  @IsUrl()
  url: string;

  @ApiPropertyOptional({
    example: 'Apartment tour',
    description: 'Title of the video',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'Virtual tour of the apartment',
    description: 'Description of the video',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}

export class BulkMediaDto {
  @ApiProperty({
    example: [
      {
        url: 'https://example.com/image1.jpg',
        description: 'Living room',
        sortOrder: 1,
      },
      {
        url: 'https://example.com/image2.jpg',
        description: 'Bedroom',
        sortOrder: 2,
      },
    ],
    description: 'Array of images to add',
  })
  @IsOptional()
  @IsArray()
  images?: AddImageDto[];

  @ApiProperty({
    example: [
      {
        url: 'https://example.com/tour.mp4',
        title: 'Apartment Tour',
        description: 'Full apartment walkthrough',
      },
    ],
    description: 'Array of videos to add',
  })
  @IsOptional()
  @IsArray()
  videos?: AddVideoDto[];
}

export class UpdateImageDto {
  @ApiPropertyOptional({
    example: 'https://example.com/image.jpg',
    description: 'URL of the image',
  })
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiPropertyOptional({
    example: 'Living room view',
    description: 'Description of the image',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'Living room with modern furniture',
    description: 'Alt text for accessibility',
  })
  @IsOptional()
  @IsString()
  altText?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether this is the primary image',
  })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class UpdateVideoDto {
  @ApiPropertyOptional({
    example: 'https://example.com/video.mp4',
    description: 'URL of the video',
  })
  @IsOptional()
  @IsUrl()
  url?: string;

  @ApiPropertyOptional({
    example: 'Apartment tour',
    description: 'Title of the video',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'Virtual tour of the apartment',
    description: 'Description of the video',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Sort order for display',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}
