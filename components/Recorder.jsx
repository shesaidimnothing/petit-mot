import { useEffect, useRef, useState } from "react";
import { Button } from "./Shared";
export default function Recorder() {
  const recorder = useRef(null),
    active = useRef(false),
    objectUrl = useRef(""),
    timer = useRef();
  const [status, setStatus] = useState("idle"),
    [url, setUrl] = useState("");
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      clearTimeout(timer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
      URL.revokeObjectURL(objectUrl.current);
    };
  }, []);
  async function record() {
    if (status === "recording") {
      recorder.current.stop();
      return;
    }
    setStatus("waiting");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const device = new MediaRecorder(stream),
        chunks = [];
      recorder.current = device;
      device.ondataavailable = (e) => chunks.push(e.data);
      device.onstop = () => {
        clearTimeout(timer.current);
        stream.getTracks().forEach((t) => t.stop());
        if (!active.current) return;
        URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = URL.createObjectURL(
          new Blob(chunks, { type: device.mimeType }),
        );
        setUrl(objectUrl.current);
        setStatus("idle");
      };
      device.start();
      setStatus("recording");
      timer.current = setTimeout(() => {
        if (device.state === "recording") device.stop();
      }, 20000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (active.current) setStatus("unavailable");
    }
  }
  return (
    <div className="box">
      <Button disabled={status === "waiting"} onClick={record}>
        {status === "recording" ? "Stop" : "Record my voice"}
      </Button>
      <div aria-live="polite">
        {status === "unavailable" ? (
          "Recording unavailable. Say it aloud, then replay the example."
        ) : status === "recording" ? (
          "Recording…"
        ) : url ? (
          <audio controls src={url} />
        ) : (
          "Optional · 20 seconds max. Audio stays on this page."
        )}
      </div>
    </div>
  );
}
