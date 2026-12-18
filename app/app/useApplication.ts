import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FieldValues, UseFormReturn } from "react-hook-form";

export default function useApplication<T extends FieldValues>(
  role: "hacker" | "volunteer",
  year: number,
  form: UseFormReturn<T>,
) {
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    watch,
    getValues,
    formState: { isSubmitting },
  } = form;
  const send = useCallback(
    async (action: "save" | "submit", data: T) => {
      const response = await fetch(`/api/app/${role}/${action}`, {
        method: "POST",
        headers: {
          "x-event-year": String(year),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }).catch(() => null);
      if (!response?.ok || response.redirected) {
        setError(
          response?.status === 409
            ? "Registration has changed. Check your dashboard before continuing."
            : `Could not ${action} your application. Please try again.`,
        );
        return;
      }
      setError("");
      if (action === "submit") router.push(`/dashboard?confirm=${role}app`);
    },
    [role, year, router],
  );

  useEffect(() => {
    if (isSubmitting) return undefined;
    let timer: ReturnType<typeof setTimeout>;
    const subscription = watch(() => {
      clearTimeout(timer);
      timer = setTimeout(() => send("save", getValues()), 2000);
    });
    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [watch, getValues, isSubmitting, send]);

  return { error, onSubmit: (data: T) => send("submit", data) };
}
