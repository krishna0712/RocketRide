// =============================================================================
// MIT License
// Copyright (c) 2026 Aparavi Software AG
// =============================================================================

/** RocketRide pipeline files — JSON with a .pipe extension (see the .pipe
 * rule in rsbuild.config.mts). Import one and pass it to
 * client.use({ pipeline }) — browser bundles cannot use filepath loading. */
declare module '*.pipe' {
	const value: Record<string, unknown>;
	export default value;
}

/** Stylesheets are loaded by Rsbuild. This declaration also keeps the
 * TypeScript language service from flagging side-effect CSS imports. */
declare module '*.css';

interface ImportMetaEnv {
	readonly VITE_WS_ENABLED?: string;
	readonly VITE_API_URL?: string;
	readonly VITE_ROCKETRIDE_URL?: string;
	readonly VITE_AI_API_URL?: string;
	readonly VITE_VECTOR_DB_URL?: string;
	readonly VITE_AUTH_API_URL?: string;
	readonly VITE_STORAGE_URL?: string;
	readonly VITE_DEMO_MODE?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
