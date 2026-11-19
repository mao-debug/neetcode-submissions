class Solution:
    def hasDuplicate(self, nums: List[int]) -> bool:
    
        ch = list()
        result = False

        for i in nums:
            if i in ch:
                result = True
            ch.append(i)

        return result
        

            