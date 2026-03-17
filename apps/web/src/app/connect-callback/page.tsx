"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ConnectCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Đang xử lý kết nối...");
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const maxPollingAttempts = 30; // Poll for 30 seconds (30 attempts * 1 second)
  const pollingAttemptsRef = useRef(0);

  useEffect(() => {
    // Log all params for debugging
    const allParams: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      allParams[key] = value;
    });
    console.log("=== Connect Callback ===");
    console.log("All query params:", allParams);

    const code = searchParams.get("code");
    const error = searchParams.get("error");
    const platform = searchParams.get("platform") || searchParams.get("state");
    const state = searchParams.get("state");

    if (error) {
      setStatus("error");
      setMessage(`Lỗi kết nối: ${error}`);
      return;
    }

    // Try to extract platform from state if not directly provided
    let detectedPlatform = platform;
    if (!detectedPlatform && state) {
      // State might contain platform info
      try {
        const stateData = JSON.parse(decodeURIComponent(state));
        detectedPlatform = stateData.platform || stateData;
      } catch {
        detectedPlatform = state;
      }
    }

    // Function to check connection status via webhook or API
    const checkConnectionStatus = async (platform?: string): Promise<boolean> => {
      try {
        const params = new URLSearchParams();
        if (platform) params.append("platform", platform);

        const response = await fetch(`/api/late/connection-status?${params.toString()}`);
        const data = await response.json();

        if (response.ok && data.connected) {
          console.log("Connection confirmed:", data);
          setStatus("success");
          setMessage(
            `Đã kết nối thành công${data.platform ? ` với ${data.platform}` : ""}!`
          );

          // Redirect or postMessage if opened as popup after 2 seconds
          setTimeout(() => {
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_SUCCESS', platform: data.platform }, window.location.origin);
              window.close();
            } else {
              router.push("/post-manual?connected=true&openModal=true");
            }
          }, 2000);
          return true;
        }
        return false;
      } catch (err) {
        console.error("Error checking connection status:", err);
        return false;
      }
    };

    // Function to start polling for webhook events
    const startPolling = (platform?: string) => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }

      pollingAttemptsRef.current = 0;

      pollingIntervalRef.current = setInterval(async () => {
        pollingAttemptsRef.current += 1;

        if (pollingAttemptsRef.current >= maxPollingAttempts) {
          // Stop polling after max attempts
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
          // Try one last time with callback API
          console.log("Max polling attempts reached, checking one last time...");
          const lastCheck = await checkConnectionStatus(platform);
          if (!lastCheck) {
            setStatus("error");
            setMessage("Không nhận được xác nhận kết nối. Vui lòng thử lại.");
          }
          return;
        }

        const connected = await checkConnectionStatus(platform);
        if (connected && pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      }, 1000); // Poll every 1 second
    };

    // If we have code, process the callback
    if (code) {
      // Call API to save account data
      const saveAccount = async () => {
        try {
          const params = new URLSearchParams();
          if (code) params.append("code", code);
          if (detectedPlatform) params.append("platform", detectedPlatform);
          if (state) params.append("state", state);

          // Add all other params
          searchParams.forEach((value, key) => {
            if (!["code", "platform", "state"].includes(key)) {
              params.append(key, value);
            }
          });

          const response = await fetch(`/api/late/callback?${params.toString()}`);
          const data = await response.json();

          if (response.ok && data.success) {
            // API returned success
            console.log("Account saved:", data.account?._id);
            setStatus("success");
            setMessage(`Đã kết nối thành công${detectedPlatform ? ` với ${detectedPlatform}` : ""}!`);

            // Redirect or postMessage if opened as popup after 2 seconds
            setTimeout(() => {
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_SUCCESS', platform: detectedPlatform }, window.location.origin);
                window.close();
              } else {
                router.push("/post-manual?connected=true&openModal=true");
              }
            }, 2000);
          } else {
            // API returned error, but start polling for webhook event
            console.warn("Callback API returned error, but will poll for webhook:", data);
            setMessage("Đang chờ xác nhận kết nối từ webhook...");
            startPolling(detectedPlatform || undefined);
          }
        } catch (err) {
          console.error("Error saving account:", err);
          // Start polling for webhook event as fallback
          setMessage("Đang chờ xác nhận kết nối từ webhook...");
          startPolling(detectedPlatform || undefined);
        }
      };

      saveAccount();
    } else {
      // No code but also no error - might be still processing
      // Start polling for webhook event
      setMessage("Đang chờ xác nhận kết nối từ webhook...");
      startPolling(detectedPlatform || undefined);

      // Also try to call API as fallback
      const trySaveAccount = async () => {
        try {
          const params = new URLSearchParams();
          if (detectedPlatform) params.append("platform", detectedPlatform);
          if (state) params.append("state", state);

          // Add all other params
          searchParams.forEach((value, key) => {
            if (!["code", "platform", "state"].includes(key)) {
              params.append(key, value);
            }
          });

          const response = await fetch(`/api/late/callback?${params.toString()}`);
          const data = await response.json();

          if (response.ok && data.success) {
            // API returned success even without code
            console.log("Account saved:", data.account?._id);
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
            setStatus("success");
            setMessage(`Đã kết nối thành công${detectedPlatform ? ` với ${detectedPlatform}` : ""}!`);

            // Redirect or postMessage if opened as popup after 2 seconds
            setTimeout(() => {
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_SUCCESS', platform: detectedPlatform }, window.location.origin);
                window.close();
              } else {
                router.push("/post-manual?connected=true&openModal=true");
              }
            }, 2000);
          } else {
            // API returned error or no success - continue polling
            console.warn("No code parameter found, and API call failed, continuing to poll:", data);
          }
        } catch (err) {
          console.error("Error in callback:", err);
          // Continue polling
        }
      };

      trySaveAccount();
    }

    // Cleanup polling on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center gap-4">
          {status === "loading" && (
            <>
              <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
              <p className="text-gray-700">{message}</p>
            </>
          )}
          {status === "success" && (
            <>
              <CheckCircle2 className="h-12 w-12 text-green-600" />
              <p className="text-gray-700">{message}</p>
              <p className="text-sm text-gray-500">Đang chuyển hướng...</p>
            </>
          )}
          {status === "error" && (
            <>
              <XCircle className="h-12 w-12 text-red-600" />
              <p className="text-gray-700">{message}</p>
              <Button onClick={() => {
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_ERROR', error: message }, window.location.origin);
                  window.close();
                } else {
                  router.push("/post-manual");
                }
              }} className="mt-4">
                Quay lại
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

