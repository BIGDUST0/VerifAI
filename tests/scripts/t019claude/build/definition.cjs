"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATE_COLUMNS = exports.TEMPLATE_VERSION_KEY = exports.META_SHEET = exports.REQUIREMENTS_SHEET = exports.TEMPLATE_FILE_NAME = exports.TEMPLATE_VERSION = void 0;
exports.TEMPLATE_VERSION = 1;
exports.TEMPLATE_FILE_NAME = `requirements-template-v${exports.TEMPLATE_VERSION}.xlsx`;
exports.REQUIREMENTS_SHEET = "Requirements";
exports.META_SHEET = "_meta";
exports.TEMPLATE_VERSION_KEY = "template_version";
exports.TEMPLATE_COLUMNS = [
    { header: "ID", required: true },
    { header: "Requirement", required: true },
    { header: "Verification Method", required: false },
    { header: "Traceability", required: false },
];
