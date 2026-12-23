import { GraphQLClient } from 'graphql-request';

import { getConnectionCookie } from './cookies';
import { getCurrentConnectionInfo } from './getCurrentConnectionInfo';
import { ListConnectionsQueryVariables, ShareInput, getSdk } from './sdk';

export enum TrackingEventList {
  CHECKOUT_FREE = 'Checkout Free Instance',
  CHECKOUT_PAID = 'Checkout Paid Instance',
  CLOUD_INVITE_USERS = 'Cloud invite users',
  CONNECT_EXISTING = 'Existing Instance Connected',
  CLOUD_PROFILE_COMPLETED = 'Cloud profile completed',
  CLOUD_PROFILE_UPDATED = 'Cloud profile updated',
  CLOUD_STORED_EDGES = 'Cloud stored edges',
  CONNECT_TO_DATASOURCE = 'Connect to datasource',
  DESIGNER_CREATE_DATA_SOURCE = 'Designer create data source',
  DESIGNER_CREATE_PROJECT = 'Designer create project',
  DESIGNER_DEFINE_RESOURCE_CSV = 'Designer define resource csv',
  DESIGNER_DEFINE_RESOURCE_VIRTUAL = 'Designer define resource virtual',
  DESIGNER_EXPORT_PROJECT = 'Designer export project',
  DESIGNER_PUBLISH_PROJECT = 'Designer publish project',
  EXPLORER_QUERY_BUILDER_EXECUTION = 'Explorer query builder execution',
  EXPLORER_TEXT_BAR_SEARCH = 'Explorer text bar search',
  KNOWLEDGE_KIT_USAGE = 'Knowledge kit usage',
  KNOWLEDGE_CATALOG_ADD_DATA_CATALOG = 'Knowledge catalog add data catalog',
  STUDIO_CREATE_DATA_SOURCE = 'Studio create data source',
  STUDIO_CREATE_MODEL = 'Studio create model',
  STUDIO_CREATE_USER = 'Studio create user',
  STUDIO_CREATE_VIRTUAL_GRAPH = 'Studio create virtual graph',
  STUDIO_EDIT_DATA_SOURCE = 'Studio edit data source',
  STUDIO_EDIT_MODEL = 'Studio edit model',
  STUDIO_EDIT_VIRTUAL_GRAPH = 'Studio edit virtual graph',
  STUDIO_SPARQL_QUERY_EXECUTION = 'Studio SPARQL query execution',
  VERIFICATION_MODAL_SEEN = 'Verification modal seen',
  VOICEBOX_USAGE = 'Voicebox usage',
}

export enum ClientTypeList {
  HUBSPOT = 'hubspot',
}

/** returns portal-sdk sdk object, or null if not in Portal */
export const getPortalSdk = () => {
  const connectionCookie = getConnectionCookie();
  if (!connectionCookie) {
    return null;
  }

  const { graphqlEndpoint } = connectionCookie;
  if (!graphqlEndpoint) {
    return null;
  }

  const client = new GraphQLClient(graphqlEndpoint);
  const sdk = getSdk(client);

  const listConnections = async (variables: ListConnectionsQueryVariables) => {
    const result = await sdk.listConnections(variables);
    if (!result.listConnections) {
      return null;
    }
    return result.listConnections.filter(
      (
        connection
      ): connection is NonNullable<(typeof result.listConnections)[0]> =>
        connection !== null
    );
  };

  return {
    addShare: async (input: ShareInput) => {
      const result = await sdk.addShare({ input });
      return result.addShare || null;
    },
    getConnectionById: async (id: string) => {
      const urlInfo = getCurrentConnectionInfo(window);
      const result = await sdk.getConnectionById({
        id,
        org_domain: urlInfo?.organizationDomain,
      });
      return result.connection || null;
    },
    getConnectionByIndex: async (index: number) => {
      const urlInfo = getCurrentConnectionInfo(window);
      const result = await sdk.getConnectionByIndex({
        index,
        org_domain: urlInfo?.organizationDomain,
      });
      return result.connection || null;
    },
    createDesignerProject: async (
      name: string,
      content: string,
      connectionId?: string,
      orgDomain?: string
    ) => {
      const result = await sdk.createDesignerProject({
        name,
        content,
        connection_id: connectionId,
        org_domain: orgDomain,
      });
      return result.createDesignerProject || null;
    },
    archiveDesignerProject: async (projectId: string) => {
      const result = await sdk.archiveDesignerProject({
        project_id: projectId,
      });
      return result.archiveDesignerProject || null;
    },
    restoreDesignerProject: async (projectId: string) => {
      const result = await sdk.restoreDesignerProject({
        project_id: projectId,
      });
      return result.restoreDesignerProject || null;
    },
    getDesignerProject: async (projectId: string) => {
      const result = await sdk.getDesignerProject({ project_id: projectId });
      return result.getDesignerProject || null;
    },
    getDesignerProjects: async () => {
      const result = await sdk.getDesignerProjects();
      return result.getDesignerProjects || null;
    },
    renameDesignerProject: async (projectId: string, name: string) => {
      const result = await sdk.renameDesignerProject({
        project_id: projectId,
        name,
      });
      return result.renameDesignerProject || null;
    },
    updateDesignerProject: async (
      projectId: string,
      content: string,
      name?: string,
      connectionId?: string,
      orgDomain?: string
    ) => {
      const result = await sdk.updateDesignerProject({
        project_id: projectId,
        content,
        name,
        connection_id: connectionId,
        org_domain: orgDomain,
      });
      return result.updateDesignerProject || null;
    },
    getVoiceboxConversation: async (conversationId: string) => {
      const result = await sdk.getVoiceboxConversation({
        conversation_id: conversationId,
      });
      if (!result.getVoiceboxConversation) {
        return null;
      }
      return {
        id: result.getVoiceboxConversation.id,
        messages:
          result.getVoiceboxConversation.message_history?.filter(
            (
              message
            ): message is NonNullable<
              (typeof result.getVoiceboxConversation.message_history)[0]
            > => message !== null
          ) || [],
      };
    },
    listConnections: async () => {
      const urlInfo = getCurrentConnectionInfo(window);
      return listConnections({ org_domain: urlInfo?.organizationDomain });
    },
    /**
     * lists the user's personal connections, regardless of the current url
     * (i.e. also when in an organization context)
     */
    listPersonalConnections: async () => listConnections({}),
    listOrganizations: async () => {
      const result = await sdk.listOrganizations();
      if (!result.listOrganizations) {
        return null;
      }
      return result.listOrganizations.filter(
        (
          organization
        ): organization is NonNullable<(typeof result.listOrganizations)[0]> =>
          organization !== null
      );
    },
    listVoiceboxConversations: async () => {
      const result = await sdk.listVoiceboxConversations();
      if (!result.listVoiceboxConversations) {
        return null;
      }
      return {
        conversations: result.listVoiceboxConversations.filter(
          (
            conversation
          ): conversation is NonNullable<
            (typeof result.listVoiceboxConversations)[0]
          > => conversation !== null
        ),
        count: result.voiceboxConversationCount?.count || 0,
      };
    },
    profile: async () => {
      const result = await sdk.profile();
      return result.profile || null;
    },
    settings: async () => {
      const result = await sdk.settings();
      return result.settings;
    },
    trackEvent: async (input: {
      event: TrackingEventList;
      client_type?: ClientTypeList;
      properties?: string;
    }) => {
      const result = await sdk.trackEvent({ input });
      return result.trackEvent || null;
    },
  };
};
