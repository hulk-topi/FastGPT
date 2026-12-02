import { NextAPI } from '@/service/middleware/entry';
import type { ApiRequestProps } from '@fastgpt/next/type';
import {
  ListTeamMembersBodySchema,
  type ListTeamMembersBodyType,
  type ListTeamMembersResponseType
} from '@fastgpt/global/openapi/support/user/team/member/api';
import { parseApiInput } from '@fastgpt/service/common/zod/requestParseError';
import { normalizePagination } from '@fastgpt/service/common/api/pagination';
import { authUserPer } from '@fastgpt/service/support/permission/user/auth';
import {
  ReadPermissionVal,
  PerResourceTypeEnum
} from '@fastgpt/global/support/permission/constant';
import { MongoTeamMember } from '@fastgpt/service/support/user/team/teamMemberSchema';
import { MongoUser } from '@fastgpt/service/support/user/schema';
import { MongoGroupMemberModel } from '@fastgpt/service/support/permission/memberGroup/groupMemberSchema';
import { MongoOrgMemberModel } from '@fastgpt/service/support/permission/org/orgMemberSchema';
import { getTmbPermission } from '@fastgpt/service/support/permission/controller';
import { TeamPermission } from '@fastgpt/global/support/permission/user/controller';
import { TeamDefaultRoleVal } from '@fastgpt/global/support/permission/user/constant';
import {
  TeamMemberRoleEnum,
  TeamMemberStatusEnum
} from '@fastgpt/global/support/user/team/constant';
import { replaceRegChars } from '@fastgpt/global/common/string/tools';

/** 社区版协作者选择器使用的团队成员只读列表。 */
async function handler(
  req: ApiRequestProps<ListTeamMembersBodyType>
): Promise<ListTeamMembersResponseType> {
  const body = parseApiInput({ req, bodySchema: ListTeamMembersBodySchema }).body;
  const { offset, pageSize } = normalizePagination(body);
  const { teamId, tmbId: currentTmbId } = await authUserPer({
    req,
    authToken: true,
    per: ReadPermissionVal
  });

  if (body.tmbIds?.length === 0) return { total: 0, list: [] };

  const scopedTmbIdSets = await Promise.all([
    body.groupId
      ? MongoGroupMemberModel.find({ groupId: body.groupId }, 'tmbId')
          .lean()
          .then((rows) => new Set(rows.map((row) => String(row.tmbId))))
      : undefined,
    body.orgId
      ? MongoOrgMemberModel.find({ teamId, orgId: body.orgId }, 'tmbId')
          .lean()
          .then((rows) => new Set(rows.map((row) => String(row.tmbId))))
      : undefined
  ]);

  const explicitIds = body.tmbIds ? new Set(body.tmbIds.map(String)) : undefined;
  const scopedIds = [explicitIds, ...scopedTmbIdSets]
    .filter((set): set is Set<string> => Boolean(set))
    .reduce<Set<string> | undefined>((result, set) => {
      if (!result) return new Set(set);
      return new Set([...result].filter((id) => set.has(id)));
    }, undefined);

  if (scopedIds && scopedIds.size === 0) return { total: 0, list: [] };

  const searchKey = body.searchKey?.trim();
  const searchRegex = searchKey ? new RegExp(replaceRegChars(searchKey), 'i') : undefined;
  const matchedUserIds = searchRegex
    ? await MongoUser.find({ $or: [{ username: searchRegex }, { contact: searchRegex }] }, '_id')
        .lean()
        .then((users) => users.map((user) => user._id))
    : [];

  const match = {
    teamId,
    ...(body.status ? { status: body.status } : {}),
    ...(scopedIds ? { _id: { $in: [...scopedIds] } } : {}),
    ...(searchRegex
      ? {
          $or: [{ name: searchRegex }, { userId: { $in: matchedUserIds } }]
        }
      : {})
  };

  const [members, total] = await Promise.all([
    MongoTeamMember.find(match).sort({ _id: 1 }).skip(offset).limit(pageSize).lean(),
    MongoTeamMember.countDocuments(match)
  ]);

  const users = await MongoUser.find(
    { _id: { $in: members.map((member) => member.userId) } },
    '_id username contact'
  ).lean();
  const userMap = new Map(users.map((user) => [String(user._id), user]));

  const list = await Promise.all(
    members.map(async (member) => {
      const user = userMap.get(String(member.userId));
      const role = body.withPermission
        ? ((await getTmbPermission({
            resourceType: PerResourceTypeEnum.team,
            teamId,
            tmbId: String(member._id)
          })) ?? TeamDefaultRoleVal)
        : undefined;
      const isOwner = member.role === TeamMemberRoleEnum.owner || user?.username === 'root';

      return {
        userId: String(member.userId),
        username: user?.username ?? member.name,
        tmbId: String(member._id),
        teamId: String(member.teamId),
        memberName: member.name,
        isSetMemberName: member.isSetMemberName ?? false,
        avatar: member.avatar,
        role: member.role,
        status: member.status ?? TeamMemberStatusEnum.active,
        contact: user?.contact ?? null,
        createTime: member.createTime,
        updateTime: member.updateTime,
        ...(body.withPermission ? { permission: new TeamPermission({ role, isOwner }) } : {}),
        ...(body.withOrgs ? { orgs: [] } : {}),
        ...(body.currentFirst && String(member._id) === currentTmbId ? { current: true } : {})
      };
    })
  );

  if (body.currentFirst) {
    list.sort(
      (a, b) => Number(String(b.tmbId) === currentTmbId) - Number(String(a.tmbId) === currentTmbId)
    );
  }

  return { total, list };
}

export default NextAPI(handler);
