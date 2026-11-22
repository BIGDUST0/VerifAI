import { TEMPLATE_FILE_NAME } from "../../template/definition";
import { generateTemplate } from "../../template/generate";

export async function GET() {
  return new Response(await generateTemplate(), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${TEMPLATE_FILE_NAME}"`,
    },
  });
}
