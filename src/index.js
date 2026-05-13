import "dotenv/config";
import connectDB from "./db/index.js";
import { app } from "./app.js";

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`SERVER IS RUNNING AT : ${process.env.PORT || 8000}`);
    });
  })
  .catch((err) => {
    console.log("DB CONNECTION FAILED !!!", err);
  });