export const TEMPLATE_VERSION = 1;
export const TEMPLATE_FILE_NAME = `requirements-template-v${TEMPLATE_VERSION}.xlsx`;
export const REQUIREMENTS_SHEET = "Requirements";
export const META_SHEET = "_meta";
export const TEMPLATE_VERSION_KEY = "template_version";
export const TEMPLATE_COLUMNS = [
  { header: "ID", required: true },
  { header: "Requirement", required: true },
  { header: "Verification Method", required: false },
  { header: "Traceability", required: false },
] as const;
