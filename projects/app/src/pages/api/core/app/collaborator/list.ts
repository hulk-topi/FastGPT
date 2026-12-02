import { NextAPI } from '@/service/middleware/entry';
import type { ApiRequestProps } from '@fastgpt/next/type';
import {
  GetAppCollaboratorListQuerySchema,
  GetAppCollaboratorListResponseSchema,
  type GetAppCollaboratorListResponseType
} from '@fastgpt/global/openapi/support/permission/api';
import { parseApiInput } from '@fastgpt/service/common/zod/requestParseError';
import { authApp } from '@fastgpt/service/support/permission/app/auth';
import {
  ManagePermissionVal,
  PerResourceTypeEnum
} from '@fastgpt/global/support/permission/constant';
import { getClbsInfo, getResourceOwnedClbs } from '@fastgpt/service/support/permission/controller';
import { shouldInheritResourcePermission } from '@fastgpt/service/support/permission/resourcePermissionPolicy';
import { MongoApp } from '@fastgpt/service/core/app/schema';

/** 社区版应用协作者查询。 */
async function handler(req: ApiRequestProps): Promise<GetAppCollaboratorListResponseType> {
  const { appId, showUsername } = parseApiInput({
    req,
    querySchema: GetAppCollaboratorListQuerySchema
  }).query;
  const { app, teamId } = await authApp({
    req,
    appId,
    per: ManagePermissionVal,
    authToken: true
  });

  const shouldReadParent =
    shouldInheritResourcePermission(app.inheritPermission) && Boolean(app.parentId);
  const [collaborators, parentCollaborators, parentApp] = await Promise.all([
    getResourceOwnedClbs({
      resourceType: PerResourceTypeEnum.app,
      teamId,
      resourceId: appId
    }),
    shouldReadParent
      ? getResourceOwnedClbs({
          resourceType: PerResourceTypeEnum.app,
          teamId,
          resourceId: app.parentId!
        })
      : [],
    shouldReadParent ? MongoApp.findById(app.parentId, 'tmbId').lean() : Promise.resolve(null)
  ]);

  const [clbs, parentClbs] = await Promise.all([
    getClbsInfo({
      clbs: collaborators,
      teamId,
      ownerTmbId: String(app.tmbId),
      showUsername
    }),
    getClbsInfo({
      clbs: parentCollaborators,
      teamId,
      ownerTmbId: parentApp?.tmbId ? String(parentApp.tmbId) : undefined,
      showUsername
    })
  ]);

  return GetAppCollaboratorListResponseSchema.parse({ clbs, parentClbs });
}

export default NextAPI(handler);
