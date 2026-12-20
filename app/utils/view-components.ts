import { defineAsyncComponent, type Component } from "vue";
import { getViewComponent } from "#shared/view-components";

/**
 * Ленивый реестр кода шорткодов: токен (`lead-button`, `InteractiveImages`) → файл
 * `app/components/view-components/<component>.vue` из реестра.
 *
 * `import.meta.glob` не грузит модули сразу — компонент подтягивается, когда реально попал на страницу.
 * Поэтому количество компонентов не влияет на начальную загрузку. Метаданные — в `shared/view-components`.
 */
const modules = import.meta.glob("../components/view-components/*.vue");

// Объект без прототипа: имя приходит из разметки, и `constructor` не должен попасть на Object.prototype.
const loaders: Record<string, () => Promise<unknown>> = Object.create(null);
for (const [path, loader] of Object.entries(modules)) {
  const name = path.slice(path.lastIndexOf("/") + 1).replace(/\.vue$/, "");
  loaders[name] = loader as () => Promise<unknown>;
}

const cache = new Map<string, Component>();

/** Асинхронный компонент по токену шорткода или `null`, если файла нет. */
export function resolveViewComponent(token: string): Component | null {
  const cached = cache.get(token);
  if (cached) return cached;

  const loader = loaders[getViewComponent(token)?.component ?? token];
  if (!loader) return null;

  const component = defineAsyncComponent(loader as () => Promise<Component>);
  cache.set(token, component);
  return component;
}
