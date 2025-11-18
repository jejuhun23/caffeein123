# 프로필 사진 마이그레이션 실행 방법

## 방법 1: MySQL Workbench 사용
1. MySQL Workbench를 엽니다
2. caffeine_app 데이터베이스에 연결합니다
3. `add_profile_photo.sql` 파일을 열거나 내용을 복사합니다
4. 실행 버튼을 클릭합니다

## 방법 2: 명령줄 (MySQL이 PATH에 있는 경우)
```bash
mysql -u root -p caffeine_app < add_profile_photo.sql
```

## 방법 3: 직접 SQL 실행
MySQL 클라이언트에서 다음 명령을 실행:

```sql
USE caffeine_app;
ALTER TABLE members ADD COLUMN profile_photo LONGTEXT NULL COMMENT '프로필 사진 (base64 인코딩)';
```

## 확인 방법
```sql
DESCRIBE members;
```

profile_photo 컬럼이 추가되었는지 확인하세요.

---

**참고**: 마이그레이션을 실행하지 않아도 앱은 정상 작동합니다. 
단, 프로필 사진 기능은 마이그레이션 후에만 사용 가능합니다.
