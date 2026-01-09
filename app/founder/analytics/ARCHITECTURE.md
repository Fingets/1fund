# Analytics Feature Architecture

## Overview

This document explains the architectural decisions for the analytics feature refactoring.

## Folder Structure

```
app/founder/analytics/
├── _components/           # Page-specific UI components
│   ├── analytics-header.tsx
│   ├── equity-distribution-chart.tsx
│   ├── funding-over-time-chart.tsx
│   ├── investors-growth-chart.tsx
│   ├── milestone-completion-chart.tsx
│   ├── project-performance-table.tsx
│   └── index.ts          # Barrel export
├── _hooks/               # Page-specific custom hooks
│   ├── use-analytics-data.ts
│   └── use-chart-options.ts
├── _types/               # Page-specific type definitions
│   └── analytics.types.ts
├── ARCHITECTURE.md       # This file
└── page.tsx             # Orchestration-only page component
```

## Architecture Principles

### 1. Separation of Concerns

Each file has a single, clear responsibility:

- **page.tsx**: Orchestration and composition only
- **\_components/**: Presentation logic
- **\_hooks/**: State and side-effects management
- **\_types/**: Type definitions
- **utils/**: Shared utility functions (global)

### 2. Local vs Global

We distinguish between feature-specific and shared code:

#### Local (prefixed with `_`)

- `_components/`: Analytics-specific UI components
  - Only used within the analytics feature
  - Tightly coupled to analytics data structures
  - Examples: `FundingOverTimeChart`, `EquityDistributionChart`

- `_hooks/`: Analytics-specific business logic
  - `useAnalyticsData`: Data fetching abstraction
  - `useChartOptions`: Chart.js configuration
  - Not reused outside analytics

- `_types/`: Analytics-specific types
  - `FounderAnalyticsData`, `ProjectPerformance`, etc.
  - Domain-specific to founder analytics

#### Global (no underscore prefix)

- `utils/format.ts`: Generic formatting utilities
  - `formatCurrency`: Used across multiple features
  - `formatNumber`, `formatPercentage`: Reusable
  - Moved to global `utils/` because it has clear reuse cases

### 3. Component Design

#### Atomic Components

Each chart is a self-contained component:

- Accepts data via props
- Manages its own presentation logic
- Handles its own animations
- Uses shared hooks for configuration

```typescript
<FundingOverTimeChart
  data={analyticsData.fundingOverTime}
  delay={0}
/>
```

#### Why This Works

- **Testable**: Each component can be tested in isolation
- **Reusable**: Charts can be reused in dashboards or reports
- **Maintainable**: Changes to one chart don't affect others
- **Team-friendly**: Different developers can work on different charts

### 4. Hook Design

#### Data Abstraction (`use-analytics-data.ts`)

```typescript
export function useAnalyticsData(): FounderAnalyticsData {
  // Currently returns mock data
  // Can be easily swapped to API call, cache, or real-time data
  return useMemo(() => founderAnalyticsData as FounderAnalyticsData, []);
}
```

**Benefits:**

- Single source of truth for analytics data
- Easy to swap data sources (mock → API → cache)
- Encapsulates data fetching logic
- Can add loading/error states later

#### Configuration Abstraction (`use-chart-options.ts`)

```typescript
export function useLineChartOptions(valueFormatter?: (value: number) => string);
export function useDoughnutChartOptions();
export function useBarChartOptions();
```

**Benefits:**

- Centralizes Chart.js configuration
- Handles theme integration (CSS variables)
- Reusable across different charts
- Easy to update styling globally

### 5. Type Safety

All components are fully typed:

```typescript
interface FundingOverTimeChartProps {
  data: FundingDataPoint[];
  delay?: number;
}
```

**Benefits:**

- Compile-time error detection
- Better IDE autocomplete
- Self-documenting code
- Prevents runtime errors

## File-by-File Reasoning

### `page.tsx` (63 lines → ~60 lines, but much clearer)

**Before:** 476 lines of mixed concerns
**After:** Minimal orchestration only

**Responsibilities:**

- Register Chart.js components
- Fetch data via hook
- Compose UI components
- Define layout structure

**Why:**

- Easy to understand the page structure at a glance
- No business logic to maintain
- Easy to add/remove features
- Clear entry point for new developers

### `_components/funding-over-time-chart.tsx`

**Responsibilities:**

- Render funding line chart
- Handle chart data transformation
- Manage animation

**Why local:**

- Specific to analytics feature
- Uses analytics-specific types
- Unlikely to be reused elsewhere

### `_hooks/use-chart-options.ts`

**Responsibilities:**

- Provide Chart.js configuration
- Handle theme integration
- Centralize chart styling

**Why local:**

- Specific to analytics charts
- Tightly coupled to analytics design
- Not a generic charting solution

**Why not in components:**

- Multiple charts share the same config
- Easier to maintain consistency
- Can be tested independently

### `_types/analytics.types.ts`

**Responsibilities:**

- Define analytics data structures
- Ensure type safety across feature

**Why local:**

- Specific to founder analytics
- Not used by other features
- Domain-specific types

### `utils/format.ts` (Global)

**Responsibilities:**

- Currency formatting
- Number formatting
- Percentage formatting

**Why global:**

- Used across multiple features (analytics, dashboard, projects)
- Generic utility with no feature-specific logic
- Clear reuse case
- Should be available app-wide

## Testing Strategy

### Unit Tests

Each file can be tested independently:

```typescript
// _hooks/use-analytics-data.test.ts
describe('useAnalyticsData', () => {
  it('returns properly typed data', () => {
    const { result } = renderHook(() => useAnalyticsData());
    expect(result.current).toHaveProperty('fundingOverTime');
  });
});

// _components/funding-over-time-chart.test.tsx
describe('FundingOverTimeChart', () => {
  it('renders chart with data', () => {
    const data = [{ month: 'Jan', amount: 1000 }];
    render(<FundingOverTimeChart data={data} />);
    expect(screen.getByText('Funding Over Time')).toBeInTheDocument();
  });
});

// utils/format.test.ts
describe('formatCurrency', () => {
  it('formats currency correctly', () => {
    expect(formatCurrency(1000)).toContain('1,000');
  });
});
```

### Integration Tests

The page component tests the orchestration:

```typescript
describe('AnalyticsPage', () => {
  it('renders all charts with data', () => {
    render(<AnalyticsPage />);
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Funding Over Time')).toBeInTheDocument();
  });
});
```

## Benefits of This Architecture

### 1. Scalability

- Easy to add new charts (create new component in `_components/`)
- Easy to add new metrics (extend types and data hook)
- Components can be moved to shared library if needed

### 2. Maintainability

- Each file has single responsibility
- Changes are localized
- Clear boundaries between concerns
- Easy to find and fix bugs

### 3. Team Collaboration

- Multiple developers can work on different charts
- Clear ownership boundaries
- No merge conflicts in large files
- Easy to review changes

### 4. Future-Proofing

- Easy to swap data sources (mock → API)
- Easy to add features (filters, exports, etc.)
- Components can be extracted to shared library
- Ready for micro-frontend architecture

### 5. Developer Experience

- Fast file navigation
- Clear file naming
- Type safety everywhere
- Self-documenting code

## Migration Guide

### Adding a New Chart

1. Create type in `_types/analytics.types.ts`
2. Add data to mock file and `useAnalyticsData` hook
3. Create component in `_components/new-chart.tsx`
4. Export from `_components/index.ts`
5. Add to `page.tsx`

### Converting Data Source (Mock → API)

1. Update `_hooks/use-analytics-data.ts`
2. Add loading/error states
3. No changes needed in components or page

### Moving Component to Shared Library

1. Move from `_components/` to `components/ui/`
2. Update import in `page.tsx`
3. Remove analytics-specific coupling
4. Add generic props interface

## Anti-Patterns Avoided

❌ **Don't:** Put all logic in page.tsx
✅ **Do:** Extract components and hooks

❌ **Don't:** Create utilities without clear reuse cases
✅ **Do:** Only move to global when actually reused

❌ **Don't:** Over-abstract too early
✅ **Do:** Start specific, refactor when patterns emerge

❌ **Don't:** Create deep component hierarchies
✅ **Do:** Keep components flat and composable

❌ **Don't:** Mix UI and business logic
✅ **Do:** Separate via hooks and components

## Conclusion

This architecture provides a scalable, maintainable foundation for the analytics feature that can grow with the application while remaining easy to understand and modify.
