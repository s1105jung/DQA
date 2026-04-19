import { defineRegistry, schema } from "@json-render/react";
import { shadcnComponentDefinitions, shadcnComponents } from "@json-render/shadcn";
import { chartDefinitions } from "./chartDefinitions";
import * as chartComponents from "./chartComponents";

const catalog = schema.createCatalog({
  components: {
    ...shadcnComponentDefinitions,
    ...chartDefinitions,
  },
  actions: {},
});

export const { registry } = defineRegistry(catalog, {
  components: {
    ...shadcnComponents,
    ...chartComponents,
  },
});

export { catalog };
