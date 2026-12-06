"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui";

type Props = {
  /** 上传后的完整存储路径（用于写入复习历史），由父组件保管 */
  onUploaded: (path: string | null) => void;
  /** 每题唯一的标识，用于生成不重复的文件名 */
  keyName: string;
};

/**
 * 浏览器原生录音（MediaRecorder），不依赖任何第三方服务。
 * 录音只存 Supabase Storage 私有桶 library-audio，路径为 <用户id>/<文件名>，
 * 存储策略保证只有本人能读写。麦克风不可用时不影响打字作答。
 */
export default function AudioRecorder({ onUploaded, keyName }: Props) {
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState<"idle" | "recording" | "recorded" | "uploading" | "uploaded" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setSupported(false);
    }
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  async function start() {
    setMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const type = rec.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        blobRef.current = blob;
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = URL.createObjectURL(blob);
        setStatus("recorded");
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = rec;
      rec.start();
      setStatus("recording");
    } catch {
      setStatus("error");
      setMessage("无法使用麦克风。请检查浏览器权限，或直接用打字作答。");
    }
  }

  function stop() {
    recorderRef.current?.stop();
  }

  function replay() {
    if (!objectUrlRef.current) return;
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = objectUrlRef.current;
    audioRef.current.play().catch(() => setMessage("回放失败，可以重新录制。"));
  }

  function rerecord() {
    blobRef.current = null;
    onUploaded(null);
    setStatus("idle");
    setMessage(null);
  }

  async function confirm() {
    if (!blobRef.current) return;
    setStatus("uploading");
    setMessage(null);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("登录已过期，请重新登录");
      const ext = blobRef.current.type.includes("mp4") ? "m4a" : "webm";
      const fileName = `${uid}/${keyName}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("library-audio")
        .upload(fileName, blobRef.current, { contentType: blobRef.current.type, upsert: false });
      if (error) throw new Error(error.message);
      onUploaded(fileName);
      setStatus("uploaded");
    } catch (err: any) {
      setStatus("error");
      setMessage("上传失败：" + err.message + "。你可以重新录制，或直接打字作答。");
    }
  }

  if (!supported) {
    return (
      <p className="text-xs text-[var(--color-muted)]">
        当前浏览器不支持录音，请用打字作答（下方输入框）。
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {status === "idle" && (
          <Button tone="quiet" onClick={start} className="text-xs">● 开始录音</Button>
        )}
        {status === "recording" && (
          <Button tone="mistake" onClick={stop} className="text-xs">■ 停止录音</Button>
        )}
        {status === "recorded" && (
          <>
            <Button tone="quiet" onClick={replay} className="text-xs">▶ 回放</Button>
            <Button tone="quiet" onClick={rerecord} className="text-xs">↻ 重录</Button>
            <Button onClick={confirm} className="text-xs">✓ 确认保存</Button>
          </>
        )}
        {status === "uploading" && <span className="text-xs text-[var(--color-muted)]">上传中…</span>}
        {status === "uploaded" && (
          <span className="text-xs text-[var(--color-action)]">✓ 录音已保存</span>
        )}
        {status === "error" && (
          <Button tone="quiet" onClick={start} className="text-xs">重试录音</Button>
        )}
      </div>
      {status === "recording" && (
        <p className="text-xs text-[var(--color-mistake)]">正在录音…说完后点「停止录音」</p>
      )}
      {message && <p className="text-xs text-[var(--color-muted)]">{message}</p>}
    </div>
  );
}
