import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

export const isAdminOrEditor: Access = ({ req: { user } }) => Boolean(user)

export const anyone: Access = () => true

export const publishedOrLoggedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } }

const noUsersExist = async (req: PayloadRequest): Promise<boolean> => {
  const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
  return totalDocs === 0
}

/** Admins, or anyone while the users collection is empty, so the first account can be created. */
export const isAdminOrFirstUser: Access = async ({ req }) =>
  req.user?.role === 'admin' || (await noUsersExist(req))

/** Same rule for a single field, used on `users.role`. */
export const isAdminOrFirstUserField: FieldAccess = async ({ req }) =>
  req.user?.role === 'admin' || (await noUsersExist(req))
