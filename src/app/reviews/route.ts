import { createReviewHandlers, reviewSetup } from "../../server/reviews";

export const { POST, GET } = createReviewHandlers({
  getSetup: () => reviewSetup(process.env),
  memoryPath: "data/verdict-memory.json",
});
