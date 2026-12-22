---
title: React
description: Install the web components.
---

```sh
npm install {{scope}}/react tailwindcss
```

Import the styles after Tailwind in your CSS entry file:

```css
@import 'tailwindcss';
@import '{{scope}}/react/styles.css';
```

Use the components:

```tsx
import { Button } from '{{scope}}/react';

export const Save = () => <Button>Save</Button>;
```
