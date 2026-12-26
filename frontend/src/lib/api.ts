export type ApiResponse<T> = { success: true; data: T; error: null } | { success: false; data: null; error: string };

export const succeed = <T>(data: T) => Response.json({ success: true, data, error: null } satisfies ApiResponse<T>);
export const fail = (status: number, error: string) =>
  Response.json({ success: false, data: null, error } satisfies ApiResponse<never>, { status });
