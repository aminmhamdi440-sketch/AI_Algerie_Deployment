import fs from "fs/promises";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const officeparser = require("officeparser");
const pdf = require("pdf-parse");

class FileParserService {
    /**
     * Parses a file based on its MIME type.
     * @param {string} filePath - The absolute path to the file.
     * @param {string} mimeType - The MIME type of the file.
     * @returns {Promise<string>} - The parsed text content.
     */
    async parseFile(filePath, mimeType) {
        // Security: Basic path traversal check
        if (filePath.includes("..")) {
            throw new Error("Invalid file path: Traversal detected");
        }

        try {
            await fs.access(filePath); // Ensure file exists before attempting to parse

            if (mimeType === "application/pdf") {
                return await this.parsePDF(filePath);
            } else if (
                mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
                mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            ) {
                return await this.parseOffice(filePath);
            } else if (mimeType.startsWith("text/")) {
                return await fs.readFile(filePath, "utf-8");
            } else {
                throw new Error("Unsupported file type: " + mimeType);
            }
        } catch (error) {
            console.error(`File Parser Error [${mimeType}]:`, error.message);
            throw new Error(`Failed to parse file: ${error.message}`);
        }
    }

    async parsePDF(filePath) {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    }

    async parseOffice(filePath) {
        return new Promise((resolve, reject) => {
            officeparser.parseOffice(filePath, (data, err) => {
                if (err) return reject(err);
                resolve(data);
            });
        });
    }
}

export default new FileParserService();
