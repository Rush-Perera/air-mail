import WorkspaceController from './WorkspaceController'
import MessageController from './MessageController'
import CampaignController from './CampaignController'
import PlannerController from './PlannerController'
import AgentController from './AgentController'
import AssistantController from './AssistantController'
import WorkflowController from './WorkflowController'
import AccountController from './AccountController'
import OutboxController from './OutboxController'
import Settings from './Settings'
const Controllers = {
    WorkspaceController: Object.assign(WorkspaceController, WorkspaceController),
MessageController: Object.assign(MessageController, MessageController),
CampaignController: Object.assign(CampaignController, CampaignController),
PlannerController: Object.assign(PlannerController, PlannerController),
AgentController: Object.assign(AgentController, AgentController),
AssistantController: Object.assign(AssistantController, AssistantController),
WorkflowController: Object.assign(WorkflowController, WorkflowController),
AccountController: Object.assign(AccountController, AccountController),
OutboxController: Object.assign(OutboxController, OutboxController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers