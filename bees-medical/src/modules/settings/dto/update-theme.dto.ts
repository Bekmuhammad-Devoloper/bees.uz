import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { ThemeType } from '../../../common/enums/theme.enum';

export class UpdateThemeDto {
  @ApiProperty({
    enum: ThemeType,
    example: ThemeType.DARK,
    description: 'Tema turi: light, dark yoki system',
  })
  @IsNotEmpty({ message: 'Tema majburiy' })
  @IsEnum(ThemeType, { message: 'Tema faqat light, dark yoki system bo\'lishi mumkin' })
  theme: ThemeType;
}
