export function isProvisionEnvironmentAllowed(environment: string | undefined, production: boolean): boolean {
  return production ? environment === 'production' : !environment || environment === 'development'
}
