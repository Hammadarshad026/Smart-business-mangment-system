import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateSalaryDto {
  @IsString()
  userId: string;

  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @IsInt()
  @Min(2000)
  year: number;

  @Type(() => Number)
  @IsNumber()
  baseAmount: number;

  @Type(() => Number)
  @IsNumber()
  bonus: number;

  @Type(() => Number)
  @IsNumber()
  deduction: number;
}
