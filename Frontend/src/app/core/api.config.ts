import { environment } from '../../environments/environment';

export const API_CONFIG = {
  BASE_URL: environment.apiBaseUrl,
  ENDPOINTS: {
    SEARCH: {
      EXECUTE: '/search/execute',
      MULTI_FILE: '/search/multi-file',
      COMPARE_ALL: '/search/compare-all',
      ALGORITHMS: '/search/algorithms',
    },
  },
} as const;
