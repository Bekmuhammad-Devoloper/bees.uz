import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((responseData) => {
        // Agar response ob'ekt bo'lsa va maxsus formatda bo'lsa (message + data)
        // faqat shu holatda data ni ajratib olamiz
        const isFormattedResponse =
          responseData &&
          typeof responseData === 'object' &&
          'message' in responseData &&
          'data' in responseData &&
          !('id' in responseData); // Entity bo'lmasa (id maydoni yo'q)

        if (isFormattedResponse) {
          return {
            success: true,
            message: responseData.message || 'Muvaffaqiyatli',
            data: responseData.data,
          };
        }

        // Oddiy entity yoki ob'ekt - to'liq qaytaramiz
        return {
          success: true,
          message: 'Muvaffaqiyatli',
          data: responseData,
        };
      }),
    );
  }
}
