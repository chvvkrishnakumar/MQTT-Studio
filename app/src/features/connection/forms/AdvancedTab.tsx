import { useEffect, useState } from "react";
import FormRow from "@/components/form-ui/form-row";
import { useController, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getProtocol } from "@/features/connection/forms/protocols";
import { DEFAULT_PROTOCOL_VERSION, PROTOCOL_VERSIONS } from "@shared/schema";

const TLS_FIELDS = [
  { name: "tls.caPath", label: "CA certificate" },
  { name: "tls.certPath", label: "Client certificate" },
  { name: "tls.keyPath", label: "Client private key" },
] as const;

function TlsFileField({ name, label }: (typeof TLS_FIELDS)[number]) {
  const { field } = useController({ name, defaultValue: "" });
  const [error, setError] = useState(false);

  const choose = async () => {
    setError(false);
    try {
      const filePath = await window.api.connections.chooseTlsFile();
      if (filePath) field.onChange(filePath);
    } catch {
      setError(true);
    }
  };

  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <div className="mt-1 flex items-center gap-2">
        <Input id={name} value={field.value ?? ""} placeholder="No file selected" readOnly />
        <Button type="button" variant="outline" onClick={choose} aria-label={`Choose ${label}`}>
          Browse…
        </Button>
        {field.value && (
          <Button type="button" variant="ghost" onClick={() => field.onChange("")} aria-label={`Clear ${label}`}>
            Clear
          </Button>
        )}
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-destructive">Could not open the file picker. Try again.</p>}
    </div>
  );
}

export default function AdvancedTab() {
  const { control, register, watch, setValue } = useFormContext();
  const protocol = watch("protocol");
  const availableVersions = getProtocol(protocol)?.versions ?? [...PROTOCOL_VERSIONS];

  const { field } = useController({ name: "protocolVersion", control });

  // Keep protocolVersion valid when protocol switches (e.g. mqtt 3.1 → wss only 3.1.1/5.0)
  useEffect(() => {
    const v = field.value as string | undefined;
    if (v && !availableVersions.includes(v as never) && availableVersions.length > 0) {
      const fallback = availableVersions.includes(DEFAULT_PROTOCOL_VERSION as never)
        ? DEFAULT_PROTOCOL_VERSION
        : availableVersions[0];
      setValue("protocolVersion", fallback, { shouldDirty: true });
    }
  }, [protocol, availableVersions, field.value, setValue]);

  return (
    <>
      <FormRow>
        <div>
          <Label>Protocol Version</Label>
          <Select
            value={field.value}
            onValueChange={(value) => setValue("protocolVersion", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableVersions.map((version) => (
                <SelectItem key={version} value={version}>
                  {version}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1 text-xs text-muted-foreground">
            Available for <span className="font-medium">{protocol ?? "mqtt"}</span>: {availableVersions.join(", ")}.{" "}
            {DEFAULT_PROTOCOL_VERSION} is most widely supported
            {availableVersions.includes("5.0" as never) ? ` — use 5.0 only if your broker requires it.` : `.`}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Keep Alive</label>
          <Input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min={0}
            {...register("keepalive", { valueAsNumber: true })}
          />
        </div>
      </FormRow>

      <FormRow>
        <div>
          <label className="block text-sm font-medium mb-1">
            Connect Timeout
          </label>
          <Input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min={0}
            {...register("connectTimeout", { valueAsNumber: true })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Reconnect Period <span className="text-xs font-normal text-muted-foreground">(ms, 0 = no auto-retry)</span>
          </label>
          <Input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min={0}
            {...register("reconnectPeriod", { valueAsNumber: true })}
          />
          <p className="mt-1 text-xs text-muted-foreground">0 disables auto-reconnect. Increase to 5000+ to reduce retry spam.</p>
        </div>
      </FormRow>

      <FormRow>
        <div>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("clean")} /> Clean Session
          </label>
        </div>
      </FormRow>

      {protocol === "mqtts" && (
        <fieldset className="mt-4 space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">TLS certificates</legend>
          <p className="text-xs text-muted-foreground">
            Choose a PEM CA certificate for a broker signed by a private CA. For mutual TLS, choose both
            the PEM client certificate and its unencrypted private key. Keep the files in their selected locations.
          </p>
          {TLS_FIELDS.map((field) => <TlsFileField key={field.name} {...field} />)}
        </fieldset>
      )}
    </>
  );
}
