export async function api(path, method = "GET", data = {}) {
  const response = await fetch("/api/" + path, {
    method,
    ...(method === "GET"
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
