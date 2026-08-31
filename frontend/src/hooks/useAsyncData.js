import { useEffect, useState } from "react";

function useAsyncData(fetcher, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await fetcher();
        if (isActive) {
          setData(result);
        }
      } catch (fetchError) {
        if (isActive) {
          setError(fetchError.message || "Unable to load data.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isActive = false;
    };
  }, [...dependencies, trigger]);

  const refresh = () => setTrigger(t => t + 1);

  return { data, loading, error, refresh };
}

export default useAsyncData;
