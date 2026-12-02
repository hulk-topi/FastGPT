import { NextAPI } from '@/service/middleware/entry';
import type { ApiRequestProps } from '@fastgpt/next/type';
import {
  UpdateAppCollaboratorBodySchema,
  type UpdateAppCollaboratorBodyType,
  type UpdateAppCollaboratorResponseType
} from '@fastgpt/global/openapi/support/permission/api';
import { parseApiInput } from '@fastgpt/service/common/zod/requestParseError';
import { authApp } from '@fastgpt/service/support/permission/app/auth';
import {
  ManagePermissionVal,
  OwnerRoleVal,
  PerResourceTypeEnum
} from '@fastgpt/global/support/permission/constant';
import { getResourceOwnedClbs } from '@fastgpt/service/support/permission/controller';
import { updateResourceCollaborators } from '@fastgpt/service/support/permission/resourcePermissionService';
import { shouldInheritResourcePermission } from '@fastgpt/service/support/permission/resourcePermissionPolicy';
import { MongoApp } from '@fastgpt/service/core/app/schema';
import { MongoTeamMember } from '@fastgpt/service/support/user/team/teamMemberSchema';
import { MongoMemberGroupModel } from '@fastgpt/service/support/permission/memberGroup/memberGroupSchema';
import { MongoOrgModel } from '@fastgpt/service/support/permission/org/orgSchema';
import { mongoSessionRun } from '@fastgpt/service/common/mongo/sessionRun';

/** 社区版应用协作者覆盖更新。 */
async function handler(
  req: ApiRequestProps<UpdateAppCollaboratorBodyType>
): Promise<UpdateAppCollaboratorResponseType> {
  const { appId, collaborators } = parseApiInput({
    req,
    bodySchema: UpdateAppCollaboratorBodySchema
  }).body;
  const { app, teamId } = await authApp({
    req,
    appId,
    per: ManagePermissionVal,
    authToken: true
  });

  await mongoSessionRun(async (session) => {
    const tmbIds = [...new Set(collaborators.flatMap((item) => (item.tmbId ? [item.tmbId] : [])))];
    const groupIds = [
      ...new Set(collaborators.flatMap((item) => (item.groupId ? [item.groupId] : [])))
    ];
    const orgIds = [...new Set(collaborators.flatMap((item) => (item.orgId ? [item.orgId] : [])))];

    const [tmbCount, groupCount, orgCount] = await Promise.all([
      MongoTeamMember.countDocuments({ teamId, _id: { $in: tmbIds } }).session(session),
      MongoMemberGroupModel.countDocuments({ teamId, _id: { $in: groupIds } }).session(session),
      MongoOrgModel.countDocuments({ teamId, _id: { $in: orgIds } }).session(session)
    ]);
    if (
      tmbCount !== tmbIds.length ||
      groupCount !== groupIds.length ||
      orgCount !== orgIds.length
    ) {
      throw new Error('Collaborator does not belong to the current team');
    }

    const ownerTmbId = String(app.tmbId);
    const newCollaborators = [
      { tmbId: ownerTmbId, permission: OwnerRoleVal },
      ...collaborators.filter((item) => item.tmbId !== ownerTmbId)
    ];
    const [oldCollaborators, parentCollaborators] = await Promise.all([
      getResourceOwnedClbs({
        resourceType: PerResourceTypeEnum.app,
        teamId,
        resourceId: appId,
        session
      }),
      shouldInheritResourcePermission(app.inheritPermission) && app.parentId
        ? getResourceOwnedClbs({
            resourceType: PerResourceTypeEnum.app,
            teamId,
            resourceId: app.parentId,
            session
          })
        : []
    ]);

    await updateResourceCollaborators({
      resource: app,
      resourceModel: MongoApp,
      resourceType: PerResourceTypeEnum.app,
      oldCollaborators,
      newCollaborators,
      parentCollaborators,
      session
    });
  });

  return undefined;
}

export default NextAPI(handler);
