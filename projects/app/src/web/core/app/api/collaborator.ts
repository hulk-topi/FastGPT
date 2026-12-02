import { GET, POST } from '@/web/common/api/request';
import type {
  GetAppCollaboratorListQueryType,
  GetAppCollaboratorListResponseType,
  UpdateAppCollaboratorBodyType,
  UpdateAppCollaboratorResponseType
} from '@fastgpt/global/openapi/support/permission/api';

export const getCollaboratorList = (appId: GetAppCollaboratorListQueryType['appId']) =>
  GET<GetAppCollaboratorListResponseType>('/core/app/collaborator/list', { appId });

export const postUpdateAppCollaborators = (body: UpdateAppCollaboratorBodyType) =>
  POST<UpdateAppCollaboratorResponseType>('/core/app/collaborator/update', body);
