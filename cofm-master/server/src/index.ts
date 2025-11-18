import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "@/routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 미들웨어
app.use(cors());
app.use(express.json({ limit: '10mb' })); // 프로필 사진 업로드를 위해 limit 증가
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 라우트
app.use("/api", routes);

// 헬스 체크
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Caffeine Advisor API is running" });
});

// 에러 핸들링
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  },
);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 API endpoint: http://localhost:${PORT}/api`);
});
