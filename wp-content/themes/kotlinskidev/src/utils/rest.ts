export const REST_NAMESPACE = "kotlinskidev/v1";

export const restPath = (route: string): string => `/${REST_NAMESPACE}${route}`;
