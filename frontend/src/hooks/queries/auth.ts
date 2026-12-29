import { authService } from "@/services/auth.service";
import { session } from "@/services/helpers/session";
import { zodResolver } from "@hookform/resolvers/zod";
import { Login, LoginSchema } from "@shared/schemas/auth.schema";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

export const NULL_LOGIN: Login = {
  identifier: "",
  password: "",
};

export const useLogin = () => {
  const { mutate, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: ({ user, accessToken }) => {
      session.set(accessToken);
      console.log(user);
    },
  });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(LoginSchema), mode: "onTouched" });

  const onSubmit = handleSubmit((vals) => mutate(vals));

  return { onSubmit, isPending, register, errors };
};
