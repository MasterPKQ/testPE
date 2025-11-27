'use client'

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Calendar22 } from "@/components/ui/date-picker"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import setTokenAPI from "@/app/api/auth/cookie"
import { apiClient } from "@/lib/apiClient"
import { useAppContext } from "@/app/app-provider"
import { UserInfo } from "@/types/userInfo"


export function SignupForm({ ...props }: React.ComponentProps<typeof Card>) {
  const router = useRouter();
  const { setToken, setUserInfo } = useAppContext();

  // 🟢 State lưu trữ dữ liệu form
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    dob: "", // date of birth
  })

  // 🟢 Hàm xử lý thay đổi input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  // 🟢 Callback nhận date từ Calendar22
  const handleDateChange = (date: Date | undefined) => {
    setFormData((prev) => ({
      ...prev,
      dob: date ? date.toISOString().split("T")[0] : "",
    }))
  }
  // 🟢 Hàm xử lý đăng nhập xã hội
  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    // Redirect to backend OAuth endpoint. Ensure trailing slash behavior.
    const base = process.env.NEXT_PUBLIC_API_URL || '/';
    const url = `${base.replace(/\/$/, '')}/oauth2/authorization/${provider}`;
    window.location.href = url;
  };

  // 🟢 Hàm gửi form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const resData = await apiClient.post<{
        code: number;
        message: string;
        result?: { token: string };
      }>('/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        dob: formData.dob,
      });

      if (resData.code === 1000) {
        toast.success("Account created successfully!")

        // setcookie
        const token = resData.result?.token || '';
        if (token) {
          await setTokenAPI(token);
          setToken(token);
          // fetch user info
          const userInfoRes = await apiClient.get<{
            code: number;
            message: string;
            result?: UserInfo;
          }>('/users/myInfo');
          if (userInfoRes.code === 1000 && userInfoRes.result) {
            setUserInfo(userInfoRes.result);
          }
        }

        // redirect to home page
        router.push('/');
      } else {
        toast.error(resData.message)
      }
    } catch (error) {
      toast.error("Failed to create account. Please try again.")
      console.error(error)
    }
  }

  return (
    <Card {...props}>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Sign up</CardTitle>
        <CardDescription>
          Enter your information to create an account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="flex flex-col gap-6">
            {/* Social buttons */}
            <FieldGroup className="flex flex-col gap-3">
              <Button variant="outline" type="button" className="w-full" onClick={() => handleSocialLogin('facebook')}>
                Sign up with Facebook
              </Button>
              <Button variant="outline" type="button" className="w-full" onClick={() => handleSocialLogin('google')}>
                Sign up with Google
              </Button>
            </FieldGroup>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-card px-2 text-muted-foreground">
                  or register manually
                </span>
              </div>
            </div>

            {/* Name fields */}
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              <Field>
                <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                <Input id="firstName" type="text" placeholder="Your first name" required onChange={handleChange} />
              </Field>
              <Field>
                <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                <Input id="lastName" type="text" placeholder="Your last name" required onChange={handleChange} />
              </Field>
            </FieldGroup>

            {/* Username */}
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input id="username" type="text" placeholder="Choose a username" required onChange={handleChange} />
            </Field>

            {/* Email */}
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" type="email" placeholder="m@example.com" required onChange={handleChange} />
              <FieldDescription>We&apos;ll use this to contact you</FieldDescription>
            </Field>

            {/* Date of Birth */}
            <Field>
              <Calendar22 onDateChange={handleDateChange} /> 
            </Field>

            {/* Password */}
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" type="password" required onChange={handleChange} />
              <FieldDescription>Must be at least 6 characters long.</FieldDescription>
            </Field>

            {/* Confirm Password */}
            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
              <Input id="confirmPassword" type="password" required onChange={handleChange} />
              { formData.password !== formData.confirmPassword && formData.confirmPassword.length > 0 && (
              <p className="text-sm text-red-600">Passwords do not match!</p>
            ) }
            </Field>
            

            {/* Submit */}
            <Field>
              <Button type="submit" className="w-full">Create Account</Button>
            </Field>

            {/* Link login */}
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Button variant="link" asChild className="p-0 h-auto font-normal">
                <Link href="/login">Sign in</Link>
              </Button>
            </p>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
