import { IsNumber, IsOptional, IsLatLong } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// Las anotaciones de tipo son necesarias: de ellas sale la conversión implícita
// del query string.
/* eslint-disable @typescript-eslint/no-inferrable-types */
export class GenerateLocationsDto {
  @ApiProperty()
  @IsNumber()
  @IsOptional()
  radius: number = 15;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  size: number = 10;

  @ApiProperty()
  @IsLatLong()
  @IsOptional()
  origin: string = '4.6482784,-74.2726198';
}
