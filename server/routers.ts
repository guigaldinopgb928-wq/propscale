import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { aiRouter } from "./routers/ai";
import { uploadRouter } from "./routers/upload";
import { completeOnboarding, updateUserProfilePicture } from "./db";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { tasksRouter } from "./routers/tasks";
import { getSessionCookieOptions } from "./_core/cookies";
import { conversationsRouter } from "./routers/conversations";
import { adminRouter } from "./routers/admin";
import { contractsRouter } from "./routers/contracts";
import { notificationsRouter } from "./routers/notifications";
import { staircaseRouter } from "./routers/staircase";
import { offersRouter } from "./routers/offers";
import { imageAnalysisRouter } from "./routers/imageAnalysis";
import { offersHistoryRouter } from "./routers/offersHistory";
import { aiModeRouter } from "./routers/aiModeRouter";
import { modeAwareChatRouter } from "./routers/modeAwareChat";
import { feedbackRouter } from "./routers/feedback";
import { userRouter } from "./routers/user";
import { promptManagementRouter } from "./routers/prompt-management";
import { storagePut } from "./storage";

// Profile picture upload router
const profileRouter = router({
  uploadProfilePicture: protectedProcedure
    .input(z.object({ 
      fileData: z.string(),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"])
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const buffer = Buffer.from(input.fileData, "base64");
        const uploadPath = `profile-pictures/${ctx.user.id}-${Date.now()}.jpg`;
        const { url } = await storagePut(uploadPath, buffer, input.mimeType);
        
        await updateUserProfilePicture(ctx.user.id, url);
        
        return { success: true, profilePictureUrl: url };
      } catch (error) {
        console.error("[Profile] Error uploading profile picture:", error);
        throw error;
      }
    }),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  ai: aiRouter,
  upload: uploadRouter,
  tasks: tasksRouter,
  profile: profileRouter,
  conversations: conversationsRouter,
  admin: adminRouter,
  contracts: contractsRouter,
  notifications: notificationsRouter,
  staircase: staircaseRouter,
  offers: offersRouter,
  imageAnalysis: imageAnalysisRouter,
  offersHistory: offersHistoryRouter,
  aiMode: aiModeRouter,
  modeAwareChat: modeAwareChatRouter,
  feedback: feedbackRouter,
  user: userRouter,
  prompts: promptManagementRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    completeOnboarding: protectedProcedure
      .input(z.object({ userType: z.string() }))
      .mutation(async ({ ctx, input }) => {
        try {
          await completeOnboarding(ctx.user.id, input.userType);
          return { success: true };
        } catch (error) {
          console.error("[Auth] Error completing onboarding:", error);
          throw error;
        }
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
