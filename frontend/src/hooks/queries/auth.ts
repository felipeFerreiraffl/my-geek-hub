import { authService } from "@/services/auth.service";
import { ApiRequestError } from "@/services/helpers/classes";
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
  const getLoginErrorMessage = ({ status }: ApiRequestError) => {
    if (status === 401) return "Incorrect email, username or password";
    if (status === 0) return "Couldn't connect. Check your internet connection";

    return "Something went wrong. Try again later";
  };

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(LoginSchema), defaultValues: NULL_LOGIN, mode: "onTouched" });

  const { mutate, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: ({ user, accessToken }) => {
      session.set(accessToken);
      console.log(user);
      window.location.assign("/home");
    },
    onError: (err) => setError("root.server", { message: getLoginErrorMessage(err) }),
  });

  const onSubmit = handleSubmit((vals) => mutate(vals));

  return { onSubmit, isPending, register, errors };
};
