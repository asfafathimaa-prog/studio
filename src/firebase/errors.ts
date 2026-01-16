export type SecurityRuleContext = {
    path: string;
    operation: 'get' | 'list' | 'create' | 'update' | 'delete';
    requestResourceData?: any;
  };
  
  export class FirestorePermissionError extends Error {
    public context: SecurityRuleContext;
  
    constructor(context: SecurityRuleContext) {
      const { path, operation } = context;
      const message = `FirestoreError: Missing or insufficient permissions: The following request was denied by Firestore Security Rules:\n${JSON.stringify({
          // Mock auth object for demonstration. In a real scenario, you might get this from your auth state.
          auth: {
              uid: 'a-user-id', // This should be dynamically populated with the actual user's UID
          },
          method: operation,
          path: `/databases/(default)/documents${path.startsWith('/') ? '' : '/'}${path}`,
      }, null, 2)}`;
      super(message);
      this.name = 'FirestorePermissionError';
      this.context = context;
  
      // This is for V8 stack trace
      if (Error.captureStackTrace) {
        Error.captureStackTrace(this, FirestorePermissionError);
      }
    }
  }
  