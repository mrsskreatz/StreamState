export function getStreams() {
  const data = localStorage.getItem("streams");
  return data ? JSON.parse(data) : [];
}

export function saveStreams(streams) {
  localStorage.setItem("streams", JSON.stringify(streams));
}