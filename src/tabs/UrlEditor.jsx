import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Stack,
  TextField,
  Typography,
  IconButton,
  Tooltip,
  Button,
  Divider,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditIcon from "@mui/icons-material/Edit";
import InfoIcon from "@mui/icons-material/Info";
import InfoDialog from "../components/InfoDialog";

const parseUrlSafe = (urlString) => {
  try {
    return new URL(urlString);
  } catch (_) {
    return null;
  }
};

const buildUrlFromParts = ({
  scheme,
  host,
  port,
  path,
  queryParams,
  fragment,
}) => {
  // Require host to be present, otherwise return empty string (invalid)
  if (!host || host.trim() === "") return "";
  const normalizedScheme = (scheme || "https").replace(":", "");
  const base = `${normalizedScheme}://${host.trim()}${
    port ? `:${String(port).trim()}` : ""
  }`;
  let u;
  try {
    u = new URL(base);
  } catch (_) {
    return "";
  }
  const normalizedPath = path?.startsWith("/") ? path : `/${path || ""}`;
  u.pathname = normalizedPath;
  // Reset then append params
  u.search = "";
  (queryParams || []).forEach(({ key, value }) => {
    if (key) u.searchParams.set(key, value ?? "");
  });
  if (fragment) u.hash = fragment.startsWith("#") ? fragment : `#${fragment}`;
  return u.toString();
};

const UrlEditor = () => {
  const [currentUrl, setCurrentUrl] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [scheme, setScheme] = useState("https");
  const [host, setHost] = useState("");
  const [port, setPort] = useState("");
  const [path, setPath] = useState("");
  const [fragment, setFragment] = useState("");
  const [queryParams, setQueryParams] = useState([]); // [{key,value}]

  // Load active tab URL if available
  useEffect(() => {
    (async () => {
      try {
        if (typeof chrome !== "undefined" && chrome.tabs) {
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const url = tabs?.[0]?.url || "";
            if (url) setCurrentUrl(url);
          });
        }
      } catch (_) {}
    })();
  }, []);

  // Parse when currentUrl changes
  useEffect(() => {
    const u = parseUrlSafe(currentUrl);
    if (!u) return;
    setScheme(u.protocol.replace(":", ""));
    setHost(u.hostname || "");
    setPort(u.port || "");
    setPath(u.pathname || "");
    setFragment(u.hash ? u.hash.replace(/^#/, "") : "");
    const qp = [];
    u.searchParams.forEach((value, key) => qp.push({ key, value }));
    setQueryParams(qp);
  }, [currentUrl]);

  const previewUrl = useMemo(() => {
    return buildUrlFromParts({
      scheme,
      host,
      port,
      path,
      queryParams,
      fragment,
    });
  }, [scheme, host, port, path, queryParams, fragment]);

  const setQueryKey = (idx, key) => {
    setQueryParams((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], key };
      return next;
    });
  };
  const setQueryValue = (idx, value) => {
    setQueryParams((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value };
      return next;
    });
  };
  const addQueryRow = () =>
    setQueryParams((prev) => [...prev, { key: "", value: "" }]);
  const removeQueryRow = (idx) =>
    setQueryParams((prev) => prev.filter((_, i) => i !== idx));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewUrl);
    } catch (_) {}
  };

  const handleApply = async () => {
    if (!previewUrl) return;
    try {
      if (typeof chrome !== "undefined" && chrome.tabs) {
        const [tab] = await new Promise((resolve) =>
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) =>
            resolve(tabs || [])
          )
        );
        if (tab && tab.id) {
          chrome.tabs.update(tab.id, { url: previewUrl });
        }
      }
    } catch (_) {}
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h6">URL Editor</Typography>
        <Tooltip title="About URL Editor">
          <IconButton
            size="small"
            onClick={() => setShowInfo(true)}
            sx={{
              border: "1px solid",
              borderColor: "info.main",
              borderRadius: 2,
              // height: 28,
              // width: 28,
              "&:hover": { bgcolor: "info.lighter", borderColor: "info.dark" },
            }}
          >
            <InfoIcon color="info" fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>

      <TextField
        label="Current URL"
        value={currentUrl}
        onChange={(e) => setCurrentUrl(e.target.value)}
        fullWidth
        size="small"
      />

      <Stack direction="row" spacing={1}>
        <TextField
          label="Scheme"
          value={scheme}
          onChange={(e) => setScheme(e.target.value)}
          size="small"
          sx={{ flex: 1 }}
        />
        <TextField
          label="Host"
          value={host}
          onChange={(e) => setHost(e.target.value)}
          size="small"
          sx={{ flex: 2 }}
        />
        <TextField
          label="Port"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          size="small"
          sx={{ flex: 1 }}
        />
      </Stack>

      <TextField
        label="Path"
        value={path}
        onChange={(e) => setPath(e.target.value)}
        size="small"
        fullWidth
      />

      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Query Parameters
        </Typography>
        <Stack spacing={1}>
          {queryParams.map((p, idx) => (
            <Stack key={idx} direction="row" spacing={1} alignItems="center">
              <TextField
                label="Key"
                value={p.key}
                onChange={(e) => setQueryKey(idx, e.target.value)}
                size="small"
                sx={{ flex: 2 }}
              />
              <TextField
                label="Value"
                value={p.value}
                onChange={(e) => setQueryValue(idx, e.target.value)}
                size="small"
                sx={{ flex: 3 }}
              />
              <Tooltip title="Remove">
                <IconButton size="small" onClick={() => removeQueryRow(idx)}>
                  ✕
                </IconButton>
              </Tooltip>
            </Stack>
          ))}
          <Button size="small" variant="outlined" onClick={addQueryRow}>
            Add parameter
          </Button>
        </Stack>
      </Box>

      <TextField
        label="Fragment"
        value={fragment}
        onChange={(e) => setFragment(e.target.value)}
        size="small"
        fullWidth
      />

      <Divider />

      <Stack spacing={1}>
        <Typography variant="subtitle2">Preview</Typography>
        <Box
          sx={{
            border: "1px solid",
            borderColor: "divider",
            p: 1,
            borderRadius: 1,
            fontFamily: "monospace",
            fontSize: "0.875rem",
            wordBreak: "break-all",
          }}
        >
          {previewUrl || "No preview available"}
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Copy to clipboard">
            <Button
              startIcon={<ContentCopyIcon />}
              variant="contained"
              onClick={handleCopy}
            >
              Copy
            </Button>
          </Tooltip>
          <Tooltip title="Apply to current tab">
            <Button
              startIcon={<EditIcon />}
              variant="outlined"
              onClick={handleApply}
            >
              Apply
            </Button>
          </Tooltip>
        </Stack>
      </Stack>
      <InfoDialog
        open={showInfo}
        onClose={() => setShowInfo(false)}
        title="How URL Editor works"
        description="This tool lets you decompose a URL, edit its parts, and rebuild it."
        features={[
          "Scheme - protocol (https/http)",
          "Host - domain or IP (example.com)",
          "Port - optional number (e.g. 443)",
          "Path - resource path (e.g. /products/123)",
          "Query - list of key/value pairs; add/remove rows",
          "Fragment - part after #",
          "Preview - shows the final URL; Copy or Apply to current tab",
        ]}
      />
    </Stack>
  );
};

export default UrlEditor;
