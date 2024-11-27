import { BiSolidError } from "react-icons/bi";

export default function NotFound() {
  return (
    <div className="flex flex-col gap-2 justify-center items-center min-h-screen ">
      <BiSolidError size={100} color="#FF3602" />
      <p className="font-bold text-2xl">페이지를 찾을 수 없습니다.</p>
      <p>알 수 없는 에러가 발생하였습니다.</p>
    </div>
  );
}
