"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/app/pages/components/button";
import { Input } from "@/app/pages/components/form-controls";
import { BaseCard } from "@/app/pages/components/card";
import type { QrScanResponse } from "@/lib/ecotour-api";

const resultTone: Record<QrScanResponse["result"], string> = {
  SUCCESS: "border-forest text-forest",
  PENDING_ADDITIONAL_VERIFICATION: "border-terracotta text-terracotta",
  INVALID: "border-terracotta text-terracotta",
  EXPIRED: "border-terracotta text-terracotta",
  SCAN_LIMIT_REACHED: "border-terracotta text-terracotta",
  INACTIVE: "border-terracotta text-terracotta",
  MISSION_MISMATCH: "border-terracotta text-terracotta",
};

export function QrScanner({
  apiUrl,
  initialToken,
}: {
  apiUrl: string;
  initialToken?: string;
}) {
  const [result, setResult] = useState<QrScanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const submitted = useRef(false);

  const submitToken = useCallback(async (token: string, idempotencyKey: string) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/api/v1/qr-codes/scans`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, idempotencyKey }),
      });
      if (!response.ok) {
        setError("Scan could not be validated.");
        return;
      }
      setResult((await response.json()) as QrScanResponse);
    } catch {
      setError("Cannot reach EcoTour. Check that the API is running.");
    } finally {
      setBusy(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    // Cancel pending automatic scans during cleanup, including Strict Mode's
    // development setup/cleanup cycle, before issuing a POST request.
    const pendingScan = initialToken
      ? window.setTimeout(() => {
          void submitToken(initialToken, crypto.randomUUID());
        }, 0)
      : undefined;
    return () => {
      window.clearTimeout(pendingScan);
      void scannerRef.current?.stop().catch(() => undefined);
    };
  }, [initialToken, submitToken]);

  async function startCamera() {
    setError(null);
    submitted.current = false;
    const scanner = new Html5Qrcode("ecotour-qr-reader");
    scannerRef.current = scanner;
    setCameraOn(true);
    await scanner.start(
      { facingMode: "environment" },
      { fps: 8, qrbox: { width: 240, height: 240 } },
      (decoded) => {
        if (submitted.current) {
          return;
        }
        submitted.current = true;
        void scanner.stop().finally(() => {
          setCameraOn(false);
          void submitToken(decoded, crypto.randomUUID());
        });
      },
      () => undefined,
    );
  }

  async function stopCamera() {
    await scannerRef.current?.stop().catch(() => undefined);
    setCameraOn(false);
  }

  return (
    <div className="space-y-6">
      <div id="ecotour-qr-reader" className="overflow-hidden rounded-2xl bg-cream-muted" />
      <div className="flex flex-wrap gap-3">
        {cameraOn ? (
          <Button type="button" variant="secondary" onClick={() => void stopCamera()}>
            Stop camera
          </Button>
        ) : (
          <Button type="button" onClick={() => void startCamera()}>
            Open camera
          </Button>
        )}
      </div>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const token = String(data.get("token") ?? "");
          void submitToken(token, crypto.randomUUID());
        }}
      >
        <Input
          label="Or paste QR token / URL"
          name="token"
          defaultValue={initialToken}
          placeholder="Token or https://…/scan?t="
        />
        <Button type="submit" disabled={busy} variant="secondary">
          {busy ? "Validating…" : "Validate"}
        </Button>
      </form>
      {error ? <p className="text-sm text-terracotta">{error}</p> : null}
      {result ? (
        <BaseCard as="div" className={`space-y-3 p-5 ${resultTone[result.result]}`}>
          <p className="text-xs uppercase tracking-[0.16em]">{result.result.replaceAll("_", " ")}</p>
          <p className="text-sm text-ink">{result.message}</p>
          {result.missions.length > 1 ? (
            <p className="text-sm text-ink">
              This QR is linked to {result.missions.length} missions. EcoTour does not pick one for you.
            </p>
          ) : null}
          {result.missions.length > 0 ? (
            <ul className="list-disc pl-5 text-sm text-ink">
              {result.missions.map((mission) => (
                <li key={mission.id}>{mission.title}</li>
              ))}
            </ul>
          ) : null}
          <p className="text-xs text-muted">
            Verification recorded: {result.verificationRecorded ? "yes" : "no"}. Mission completion
            changed: {result.completionChanged ? "yes" : "no"}.
          </p>
        </BaseCard>
      ) : null}
    </div>
  );
}
