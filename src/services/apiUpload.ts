const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "/api";

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/uploads`, {
      method: "POST",
      body: form,
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Unable to upload the image. Start the CivicProof API and try again."
    );
  }
  const payload = (await response.json().catch(() => null)) as
    | { data?: { url: string }; error?: { message: string } }
    | null;
  if (!response.ok || !payload?.data?.url) {
    throw new Error(
      payload?.error?.message ?? "The image upload could not be completed."
    );
  }
  return payload.data.url;
}
