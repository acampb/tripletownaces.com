# UI Pattern Recipes

Reusable pattern recipes for common UI scenarios. Reference when implementing these specific patterns.

## Contents

- [Toast Pattern](#toast-pattern)
- [DangerZone Pattern](#dangerzone-pattern)
- [Nested Dialogs in Sheets](#nested-dialogs-in-sheets)
- [Merged Data Display Pattern](#merged-data-display-pattern)
- [Z-Index and Stacking Contexts](#z-index-and-stacking-contexts)
- [Server Actions + React Hook Form](#server-actions--react-hook-form)
- [useWatch for Reactive Form UI](#usewatch-for-reactive-form-ui)
- [Multi-Step Form Pattern](#multi-step-form-pattern)

## Toast Pattern

Use Sonner (or your project's toast library) for notifications:

```typescript
import { toast } from 'your-ui-package'

const onSubmit = (data) => {
  mutate(data, {
    onSuccess: () => {
      toast.success('Item saved successfully')
      onOpenChange(false)
    }
  })
}
```

**Error handling rule:** Inline errors for sheets/modals, `toast.error()` for background operations.

- Sheets/forms: Use `form.setError('root', { message: ... })` or `useState` + error component
- Background ops (auto-save, sync): Use `toast.error()`

**Key principles:**

- Call toast before closing sheets (`onOpenChange(false)`)
- Inline errors for mutations - no `toast.error()` in sheets/forms

---

## DangerZone Pattern

Use a `DangerZone` component for destructive actions in settings:

```typescript
<DangerZone description="Once you delete this, there is no going back.">
  <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
    <Trash2 className="size-4" />
    Delete
  </Button>
</DangerZone>
```

For settings sheets with multiple sections, put DangerZone in its own navigation item. Users must intentionally navigate to destructive actions.

---

## Nested Dialogs in Sheets

When using confirmation dialogs inside sheets, render the dialog using a `dialogs` prop or portal, NOT as a sibling:

```typescript
// CORRECT - Dialog inside Sheet's portal
<Sheet
  dialogs={<ConfirmationDialog open={confirmOpen} {...props} />}
>
  {/* Sheet content */}
</Sheet>

// WRONG - Dialog as sibling causes focus trap conflicts
<>
  <Sheet>{/* content */}</Sheet>
  <ConfirmationDialog open={confirmOpen} {...props} />
</>
```

Exception: Sheets that don't support a `dialogs` prop should render dialogs as siblings (outside the sheet).

### ConfirmationDialog API

If your project has a `ConfirmationDialog` component (built on AlertDialog), use the correct prop names — these are commonly confused:

```typescript
<ConfirmationDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  title="Delete Item"
  description="Are you sure? This cannot be undone."
  confirmLabel="Delete"           // NOT actionLabel
  confirmVariant="destructive"    // NOT variant
  onConfirm={handleDelete}        // NOT onAction
  isPending={isPending}
/>
```

**Key props:** `confirmLabel` (button text), `confirmVariant` ("default" | "destructive" | "success"), `onConfirm` (callback), `isPending` (loading state on button).

---

## Merged Data Display Pattern

When displaying data merged from multiple sources (e.g., global defaults + custom overrides):

**Add a `source` field to distinguish origin:**

```typescript
interface MergedSetting {
  id: string
  key: string
  value: string
  source: 'default' | 'override'
}
```

**Compare by semantic fields, not IDs** (IDs come from different domains).

**Visual distinction for custom items:**

```typescript
{setting.source === 'override' && (
  <Badge variant="outline" className="text-primary border-primary/30">
    Custom
  </Badge>
)}
```

---

## Z-Index and Stacking Contexts

**Map/Leaflet Components:** Maps use high z-index values (400+). Add `z-0` to the map container to create a stacking context, keeping map controls contained so popovers and dialogs appear above.

**Always read component definitions** before using any prop to verify behavior rather than assuming.

---

## Server Actions + React Hook Form

When using Next.js Server Actions with forms, share the Zod schema between client validation (RHF) and server validation (the action):

```typescript
// In contracts or shared schema file
export const createItemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  category: z.string().min(1, 'Category is required')
})

// Client: React Hook Form validates before submit
const form = useForm<z.infer<typeof createItemSchema>>({
  resolver: zodResolver(createItemSchema)
})

// Server Action: validates again server-side
'use server'
export async function createItem(data: z.infer<typeof createItemSchema>) {
  const parsed = createItemSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }
  // ... create item
}
```

Use `useActionState` to bridge RHF with server actions when you need server-side error feedback in the form.

---

## useWatch for Reactive Form UI

Use `useWatch` when UI needs to react to form field changes (conditional fields, dependent selects, live previews):

```typescript
import { useWatch } from 'react-hook-form'

// Watch a single field
const frequency = useWatch({ control: form.control, name: 'frequency' })

// Conditional rendering based on form value
{frequency === 'recurring' && (
  <TextField label="End Date" {...form.register('endDate')} />
)}
```

**Key difference:** `useWatch` subscribes and triggers re-renders when the value changes. `form.watch()` reads the current value without subscribing — use it in event handlers, not in render.

---

## Multi-Step Form Pattern

For wizard-style forms, use per-step Zod schemas with `FormProvider` for shared state:

```typescript
const stepSchemas = [
  z.object({ name: z.string().min(1), email: z.string().email() }),
  z.object({ plan: z.enum(['free', 'pro']), billing: z.string() }),
  z.object({ agree: z.literal(true, { error: 'Must accept terms' }) })
]

function MultiStepForm() {
  const [step, setStep] = useState(0)
  const form = useForm({ resolver: zodResolver(stepSchemas[step]) })

  const nextStep = async () => {
    const valid = await form.trigger() // Validate current step only
    if (valid) setStep(s => s + 1)
  }

  return (
    <FormProvider {...form}>
      {step === 0 && <StepBasicInfo />}
      {step === 1 && <StepPlan />}
      {step === 2 && <StepConfirm />}
      <StepNavigation step={step} onNext={nextStep} onBack={() => setStep(s => s - 1)} />
    </FormProvider>
  )
}
```

**Key points:** Use `form.trigger()` for per-step validation. Keep all steps in one `FormProvider` so data persists across steps. The final step calls `form.handleSubmit()` to submit all data.

---

## globals.css Template

Authoritative theme variable template for shadcn/ui projects. In monorepos, this file lives at `packages/ui/src/globals.css`. In standalone projects, it lives at `src/globals.css` or `app/globals.css`.

### Tailwind v4 Template

```css
@import 'tailwindcss';

@theme {
  /* Primary */
  --color-primary: oklch(0.21 0.006 285.88);
  --color-primary-foreground: oklch(0.98 0.005 285.88);

  /* Secondary */
  --color-secondary: oklch(0.97 0.001 286.38);
  --color-secondary-foreground: oklch(0.21 0.006 285.88);

  /* Muted */
  --color-muted: oklch(0.97 0.001 286.38);
  --color-muted-foreground: oklch(0.55 0.014 285.88);

  /* Accent */
  --color-accent: oklch(0.97 0.001 286.38);
  --color-accent-foreground: oklch(0.21 0.006 285.88);

  /* Semantic status colors — each has base, foreground, and muted */
  --color-success: oklch(0.62 0.19 145);
  --color-success-foreground: oklch(0.98 0.02 145);
  --color-success-muted: oklch(0.95 0.05 145);

  --color-warning: oklch(0.75 0.18 85);
  --color-warning-foreground: oklch(0.25 0.05 85);
  --color-warning-muted: oklch(0.95 0.06 85);

  --color-destructive: oklch(0.58 0.22 29);
  --color-destructive-foreground: oklch(0.98 0.02 29);
  --color-destructive-muted: oklch(0.95 0.05 29);

  --color-info: oklch(0.62 0.15 250);
  --color-info-foreground: oklch(0.98 0.02 250);
  --color-info-muted: oklch(0.95 0.04 250);

  /* Chrome — borders, inputs, focus rings */
  --color-border: oklch(0.92 0.004 286.32);
  --color-input: oklch(0.92 0.004 286.32);
  --color-ring: oklch(0.87 0.006 286.38);

  /* Surfaces */
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.21 0.006 285.88);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.21 0.006 285.88);
  --color-popover: oklch(1 0 0);
  --color-popover-foreground: oklch(0.21 0.006 285.88);

  /* Sidebar (if using sidebar layout) */
  --color-sidebar: oklch(0.98 0.001 286.38);
  --color-sidebar-foreground: oklch(0.21 0.006 285.88);
  --color-sidebar-accent: oklch(0.97 0.001 286.38);
  --color-sidebar-accent-foreground: oklch(0.21 0.006 285.88);
  --color-sidebar-border: oklch(0.92 0.004 286.32);
  --color-sidebar-ring: oklch(0.87 0.006 286.38);

  /* Border radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
}

/* Dark mode overrides */
.dark {
  --color-primary: oklch(0.92 0.004 286.32);
  --color-primary-foreground: oklch(0.21 0.006 285.88);
  --color-background: oklch(0.14 0.005 285.88);
  --color-foreground: oklch(0.98 0.005 285.88);
  /* ... override remaining variables for dark theme */
}
```

### Key Principles

- **OKLCH format** - Better perceptual uniformity than HSL. All new projects should use OKLCH.
- **Semantic names** - `success`, `warning`, `destructive`, `info` — never `green-500` or `red-600`.
- **Status color triads** - Each status color has `base`, `-foreground`, and `-muted` variants for backgrounds, text, and subtle fills.
- **Monorepo location** - Theme lives in `packages/ui/src/globals.css`. Apps import it, never duplicate it.
- **Dark mode** - Use `.dark` class on `<html>`. Override only the variables that change — the component classes stay the same.

### Consuming App CSS

In a monorepo, each app imports the shared theme and adds only app-specific overrides:

```css
/* apps/web-app/src/app/globals.css */
@import '@your-org/ui/src/globals.css';

/* App-specific additions only */
@theme {
  --color-app-nav: oklch(0.25 0.05 250);
}
```

**Never copy the full variable set into app CSS.** Import from the UI package and override selectively.
