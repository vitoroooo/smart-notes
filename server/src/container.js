import { createClassroomRepository } from './repositories/classroom-repository.js';
import { createMembershipRepository } from './repositories/membership-repository.js';
import { createNoteRepository } from './repositories/note-repository.js';
import { createScanRepository } from './repositories/scan-repository.js';
import { createUserRepository } from './repositories/user-repository.js';
import { createAccessPolicy } from './services/access-policy.js';
import { createAuthService } from './services/auth-service.js';
import { createClassroomService } from './services/classroom-service.js';
import { createDownloadService } from './services/download-service.js';
import { createNoteService } from './services/note-service.js';
import { createScanService } from './services/scan-service.js';
import { createTokenService } from './utils/tokens.js';

// Merakit repository dan service sekali, lalu dibagikan ke route.
export function createContainer({ config, db, storage, processor }) {
  const users = createUserRepository(db);
  const classrooms = createClassroomRepository(db);
  const memberships = createMembershipRepository(db);
  const notes = createNoteRepository(db);
  const tokens = createTokenService(config);
  const access = createAccessPolicy({ memberships });
  const scanService = createScanService({ scans: createScanRepository(db), processor, tmpDir: config.tmpDir });
  const noteService = createNoteService({ notes, access, scanService, storage });
  return {
    users,
    tokens,
    authService: createAuthService({ users, tokens }),
    classroomService: createClassroomService({ db, classrooms, memberships }),
    scanService,
    noteService,
    downloadService: createDownloadService({ notes, noteService, storage, processor, tmpDir: config.tmpDir }),
  };
}
