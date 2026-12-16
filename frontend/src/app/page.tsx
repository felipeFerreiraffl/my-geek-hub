import Button from "@/components/ui/core/Button";
import Field from "@/components/ui/core/Field";

export default function Page() {
  return (
    <div>
      <h1>Home</h1>
      <Button label="Default" variant="default" />
      <Button label="Secondary button" variant="secondary" />
      <Field label="Email or username" id="email-username" />
    </div>
  );
}
