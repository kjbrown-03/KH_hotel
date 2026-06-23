import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock ENV so getStorageConfig doesn't throw
vi.mock("./_core/env", () => ({
  ENV: {
    forgeApiUrl: "https://storage.example.com/api/",
    forgeApiKey: "test-api-key-123",
  },
}));

// Mock global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

import { storagePut, storageGet } from "./storage";

describe("storage", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  describe("storagePut", () => {
    it("uploads data and returns key and url", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ url: "https://cdn.example.com/uploads/image.png" }),
      });

      const result = await storagePut("uploads/image.png", Buffer.from("data"), "image/png");

      expect(result.key).toBe("uploads/image.png");
      expect(result.url).toBe("https://cdn.example.com/uploads/image.png");
      expect(mockFetch).toHaveBeenCalledTimes(1);

      const [url, options] = mockFetch.mock.calls[0];
      expect(url.toString()).toContain("v1/storage/upload");
      expect(url.toString()).toContain("path=uploads%2Fimage.png");
      expect(options.method).toBe("POST");
      expect(options.headers).toEqual({ Authorization: "Bearer test-api-key-123" });
    });

    it("strips leading slashes from the key", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ url: "https://cdn.example.com/file.txt" }),
      });

      const result = await storagePut("/file.txt", "content", "text/plain");

      expect(result.key).toBe("file.txt");
    });

    it("throws when upload fails", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 403,
        statusText: "Forbidden",
        text: () => Promise.resolve("Access denied"),
      });

      await expect(storagePut("key.txt", "data")).rejects.toThrow(
        "Storage upload failed (403 Forbidden): Access denied"
      );
    });

    it("handles string data input", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ url: "https://cdn.example.com/doc.json" }),
      });

      const result = await storagePut("doc.json", '{"hello":"world"}', "application/json");

      expect(result.url).toBe("https://cdn.example.com/doc.json");
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("storageGet", () => {
    it("returns key and download url", async () => {
      mockFetch.mockResolvedValue({
        json: () => Promise.resolve({ url: "https://cdn.example.com/signed/file.pdf" }),
      });

      const result = await storageGet("documents/file.pdf");

      expect(result.key).toBe("documents/file.pdf");
      expect(result.url).toBe("https://cdn.example.com/signed/file.pdf");

      const [url, options] = mockFetch.mock.calls[0];
      expect(url.toString()).toContain("v1/storage/downloadUrl");
      expect(url.toString()).toContain("path=documents%2Ffile.pdf");
      expect(options.method).toBe("GET");
      expect(options.headers).toEqual({ Authorization: "Bearer test-api-key-123" });
    });

    it("strips leading slashes from the key", async () => {
      mockFetch.mockResolvedValue({
        json: () => Promise.resolve({ url: "https://cdn.example.com/photo.jpg" }),
      });

      const result = await storageGet("///photo.jpg");

      expect(result.key).toBe("photo.jpg");
    });
  });
});
